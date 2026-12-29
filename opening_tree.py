"""Build an eight-ply prefix tree. Requires pip install chess==1.11.2."""
# Position labels from https://github.com/lichess-org/chess-openings (CC0), through ply eight.
import json
from pathlib import Path
import chess

def opening_tree(openings, lines):
    # Indices refer to the same flattened game list as the browser.
    names = json.loads(Path(__file__).with_name('opening_names.json').read_text())
    root = ['', '', '', [], []]
    board = chess.Board()
    for index, game in enumerate(g for group in openings.values() for g in group):
        node = root
        board.reset()
        for token in lines[game['url']][:8]:
            move = board.parse_san(token.rstrip('!?'))
            uci = move.uci()
            child = next((c for c in node[3] if c[1] == uci), None)
            san = board.san(move)
            board.push(move)
            if child is None:
                child = [san, uci, names.get(board.board_fen(), ''), [], []]
                node[3].append(child)
            node = child
        node[4].append(index)
    return root
