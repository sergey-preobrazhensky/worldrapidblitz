"""Project final blitz places from one immutable Chess-Results snapshot.

Run .venv/bin/python update.py --blitz. The first run builds BBP Pairings
with build-forecast.sh. No simulation, network calls or engine on the client.
"""
import math
import os
import re
import subprocess
from itertools import accumulate
from pathlib import Path

ROOT = Path(__file__).resolve().parent
BINARY = ROOT / '.venv/bin/forecast'


def ensure_binary():
    build = ROOT / 'build-forecast.sh'
    if not BINARY.is_file() or BINARY.stat().st_mtime < max(
            path.stat().st_mtime for path in (build, ROOT / 'forecast.cpp')):
        subprocess.run(['bash', build], check=True)


def calibration(players, games):
    # Fit expected score (draw = 1/2) vs colour and Elo difference.
    elo = [p['elo'] for p in players]
    a, b = 0., math.log(10)
    for _ in range(8):
        # Weak ridge priors at neutral colour and the standard Elo slope.
        u, v, h, k, l = -5*a, 3*(math.log(10)-b), 5., 0., 3.
        for i, j, y in games:
            x = (elo[i]-elo[j])/400
            e = 1/(1+math.exp(-a-b*x))
            w = e*(1-e)
            u += y-e
            v += (y-e)*x
            h += w
            k += w*x
            l += w*x*x
        a += (u*l-v*k)/(h*l-k*k)
        b += (v*h-u*k)/(h*l-k*k)
    if b <= 0:
        raise ValueError('Nonpositive Elo slope')
    power = elo.copy()
    draws = denom = 0
    for i, j, y in games:
        e = 1/(1+math.exp(-a-b*(elo[i]-elo[j])/400))
        # Shrink performance towards starting strength, 12 Elo per excess point.
        power[i] += 12*(y-e)
        power[j] -= 12*(y-e)
        draws += y == .5
        denom += 4*e*(1-e)
    return power, b/400, 400*a/b, min(.5, draws/denom)


def encode(data, cross, offset, total, paths, branches):
    n = data['n']
    ps = data['players']
    ids = [int(p['card'].split('snr=')[-1])-1 for p in ps]
    if sorted(ids) != list(range(len(ps))) or len(ps) != len(cross):
        raise ValueError('Inconsistent starting numbers')
    # Cross-table opponents are current ranks. The pairing engine needs
    # stable zero-based starting numbers, including absent players.
    rank = {i: position for position, i in enumerate(ids, 1)}
    players = [ps[rank[i]-1] for i in range(len(ps))]
    history = [[] for p in ps]
    games = []
    upcoming = [''] * len(ps)
    for i, p, row in zip(ids, ps, cross):
        for cell in p['rounds']:
            m = re.fullmatch(r'(\d+)([wb])([01½+-])', cell)
            if m:
                opp = ids[int(m[1])-1]
                color = int(m[2]=='b')
                result = {'1':2, '½':1, '0':0, '+':2, '-':0}[m[3]]
                played = int(m[3] in '01½')
                history[i].append((opp, color, result, played, 1))
                if played and not color:
                    games.append((i, opp, result/2))
            elif cell in ('-0','-1','-½'):
                history[i].append((i, 2, '0½1'.index(cell[1]), 0, int(cell=='-1')))
            else:
                raise ValueError(f'Unknown result {cell!r}')
        if len(history[i]) != n or sum(g[2] for g in history[i]) != 2*p['pts']:
            raise ValueError(f"Inconsistent results for {p['name']}")
        if n < total:
            upcoming[i] = row[offset+n]
    for i, rounds in enumerate(history):
        for r, (j, c, s, played, _) in enumerate(rounds):
            if j != i and history[j][r] != (i, 1-c, 2-s, played, 1):
                raise ValueError('Cross table does not match standings')

    known = any(re.fullmatch(r'\d+[wb]', cell) for cell in upcoming)
    pairs = [-2] * len(ps)
    for i, cell in enumerate(upcoming):
        if not known:
            if players[i]['rounds'][-1]=='-0':
                pairs[i] = -1
        elif cell in ('-0', '-1'):
            pairs[i] = -1 if cell=='-0' else i
        elif re.fullmatch(r'\d+[wb]', cell):
            j = ids[int(cell[:-1])-1]
            if upcoming[j] != str(rank[i]) + ('b' if cell[-1]=='w' else 'w'):
                raise ValueError('Inconsistent next round')
            if cell.endswith('w'):
                pairs[i] = j
        else:
            raise ValueError(f'Incomplete next round {cell!r}')

    power, slope, white, draw = calibration(players, games)
    first = history[0][0][1]
    lines = [[len(ps), n, total, first, paths, branches, slope, white, draw]]
    for i, p in enumerate(players):
        lines.append([p['elo'], power[i], pairs[i]])
        lines.extend(history[i])
    if n == total:
        lines.append(ids)  # official Swiss standings, in starting-number IDs
    return players, known, ''.join(' '.join(map(str, line))+'\n' for line in lines)


def rank_range(hist, runs):
    """Best and worst observed ranks, with the same empirical 50th percentile."""
    if sum(hist) != runs or not runs or hist[0] or hist[4] or min(hist) < 0:
        raise ValueError('Invalid place histogram')
    observed = [rank for rank, count in enumerate(hist) if count]
    median = next(i for i, count in enumerate(accumulate(hist)) if 2*count >= runs)
    # Both losing semifinalists occupy 3rd–4th, recorded in bin 3.
    worst = observed[-1]
    return [observed[0], median, 4 if worst == 3 else worst]


def add_forecast(data, cross, offset, total, paths=1000, branches=10):
    ensure_binary()
    players, known, payload = encode(data, cross, offset, total, paths, branches)
    env = dict(os.environ)
    env.setdefault('OMP_NUM_THREADS', '8')
    proc = subprocess.run([BINARY], input=payload, text=True, stdout=subprocess.PIPE,
                          check=True, env=env)
    return apply_forecast(data, players, proc.stdout, paths, branches, known)


def apply_forecast(data, players, output, paths, branches, known):
    runs = paths*branches
    rows = [list(map(int, row.split())) for row in output.splitlines()]
    size = len(players)
    if len(rows) != 2*size or any(len(row) != size+1 for row in rows[size:]):
        raise ValueError('Truncated forecast')
    # Each scenario awards two bronzes and skips 4th place.
    expected = [0, runs, runs, 2*runs, 0] + [runs]*(size-4)
    if [sum(col) for col in zip(*rows[size:])] != expected:
        raise ValueError('Inconsistent distribution of final ranks')
    for p, hist in zip(players, rows[size:]):
        p['forecast'] = rank_range(hist, runs)
    data['simulation'] = dict(runs=runs, paths=paths, paired=known, coverage=100)
    return rows[:size]
