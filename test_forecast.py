"""Small offline checks after running ./build-forecast.sh."""
import unittest

from forecast import add_forecast, encode, rank_range


def field():
    # The first four have three wins over the lower half. Starting numbers
    # are deliberately different from the current ranks.
    players = [dict(card=f'?snr={8-i}', elo=2400, pts=3 if i<4 else 0, rounds=[])
               for i in range(8)]
    for r in range(3):
        for i in range(4):
            j = 4+(i+r)%4
            players[i]['rounds'].append(f"{j+1}{'wb'[r%2]}1")
            players[j]['rounds'].append(f"{i+1}{'bw'[r%2]}0")
    next_round = ['2b','1w','4w','3b','6w','5b','8b','7w']
    return {'n':3, 'players':players}, [p['rounds']+[cell] for p,cell in zip(players,next_round)]


class ForecastTest(unittest.TestCase):
    def test_range_keeps_even_one_in_ten_thousand(self):
        hist = [0, 0, 1, 0, 0, 9998, 0, 1, 0]
        self.assertEqual(rank_range(hist, 10000), [2, 5, 7])

    def test_single_place_and_shared_bronze(self):
        self.assertEqual(rank_range([0, 0, 0, 0, 0, 10], 10), [5, 5, 5])
        self.assertEqual(rank_range([0, 0, 0, 10, 0, 0], 10), [3, 3, 4])

    def test_knockout(self):
        d, cross = field()
        add_forecast(d, cross, 0, 3, paths=50, branches=10)
        for p in d['players'][:4]:
            lo, median, hi = p['forecast']
            self.assertEqual((lo, hi), (1, 4))
            self.assertIn(median, (1, 2, 3))
        for rank, p in enumerate(d['players'][4:], 5):
            self.assertEqual(p['forecast'], [rank]*3)

    def test_published_and_computed_pairings(self):
        d, cross = field()
        add_forecast(d, cross, 0, 5, paths=8, branches=5)
        self.assertTrue(d['simulation']['paired'])
        self.assertEqual(d['simulation']['runs'], 40)
        self.assertEqual(d['simulation']['coverage'], 100)
        for p in d['players'][:4]:
            self.assertLessEqual(p['forecast'][2], 4)
        again, _ = field()
        add_forecast(again, cross, 0, 5, paths=8, branches=5)
        self.assertEqual(d, again)

    def test_inconsistent_draw(self):
        d, cross = field()
        cross[0][-1] = '3b'
        with self.assertRaisesRegex(ValueError, 'Inconsistent next round'):
            encode(d, cross, 0, 4, 1, 1)


if __name__ == '__main__':
    unittest.main()
