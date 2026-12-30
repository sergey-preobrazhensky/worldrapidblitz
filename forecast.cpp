// Tournament simulation linked to BBP Pairings (FIDE Dutch, 2026).
#include <algorithm>
#include <array>
#include <cmath>
#include <iostream>
#include <numeric>
#include <random>
#include <stdexcept>
#include <vector>
#include <omp.h>
#include <swisssystems/dutch.h>
#include <tournament/tournament.h>

using namespace std;
using namespace tournament;
using Pair = swisssystems::Pairing;
struct Field {
    Tournament start;
    vector<Pair> published;
    vector<int> finalSwissOrder;
    vector<int> absent;
    vector<double> strength;
    double slope, white, draw;
    int count, paths, branches;

    void read() {
        int n, total, first;
        cin >> count >> n >> total >> first >> paths >> branches >> slope >> white >> draw;
        start.initialColor = Color(first);
        start.playedRounds = n;
        start.expectedRounds = total;
        start.swissSystem = swisssystems::DUTCH;
        for (int i=0;i<count;i++) {
            int elo, next;
            double power;
            cin >> elo >> power >> next;
            strength.push_back(power);
            start.playersByRank.push_back(i);
            start.players.emplace_back(i,0,elo);
            Player &p=start.players.back();
            for(int j=0;j<n;j++){
                int opp,color,result,played,paired;
                cin >> opp >> color >> result >> played >> paired;
                p.matches.emplace_back(opp,Color(color),MatchScore(result),played,paired);
                p.scoreWithoutAcceleration+=5*result;
            }
            if(next==-1) absent.push_back(i);
            else if(next>=0) published.emplace_back(i,next);
        }
        if(n==total){
            finalSwissOrder.resize(count);
            for(int &id:finalSwissOrder)cin>>id;
        }
        if(!cin) throw runtime_error("Incomplete input");
    }
    void markAbsent(Tournament &t) const {
        for(int i:absent) t.players[i].matches.emplace_back(i);
    }
    list<Pair> pairings(Tournament &t) const {
        t.updateRanks();
        t.computePlayerData();
        return swisssystems::dutch::computeMatching(Tournament(t));
    }
};

struct Simulation {
    const Field &f;
    mt19937_64 rng;
    double random01(){return (rng()>>11)*0x1.0p-53;}
    int game(int a,int b) {
        const double e=1/(1+exp(-f.slope*(f.strength[a]-f.strength[b]+f.white)));
        const double halfDraw=2*f.draw*e*(1-e);
        double u=random01();
        return u<e-halfDraw ? 2 : u<e+halfDraw ? 1 : 0;
    }
    void play(Tournament &t,const Pair &p){
        int a=p.white,b=p.black;
        bool bye=a==b;
        int result=bye?2:game(a,b);
        auto record=[&](int i,int j,Color c,int s){
            auto &x=t.players[i];
            if(x.matches.size()!=t.playedRounds) throw runtime_error("Duplicate player");
            x.matches.emplace_back(j,c,MatchScore(s),!bye,true);
            x.scoreWithoutAcceleration+=5*s;
        };
        record(a,b,bye?COLOR_NONE:COLOR_WHITE,result);
        if(!bye) record(b,a,COLOR_BLACK,2-result);
    }
    // Two games per colour. Unknown time bids: random colours,
    // balanced Armageddon odds at equal strength, Black gets draw odds.
    int match(int a,int b){
        int diff=game(a,b)-game(b,a);
        diff+=game(a,b)-game(b,a);
        if(diff) return diff>0?a:b;
        if(random01()<.5)swap(a,b);
        return random01()<1/(1+exp(-f.slope*(f.strength[a]-f.strength[b])))?a:b;
    }
    // Points and Buchholz in half-points. FIDE C.07 art. 16, WRBC 4.3.1.4.
    vector<array<int,4>> keys(const Tournament &t){
        vector<int> adjusted;
        for(const auto &p:t.players){
            int v=p.scoreWithoutAcceleration/5;
            for(auto it=p.matches.rbegin();it!=p.matches.rend();++it){
                if(it->gameWasPlayed || it->matchScore==MATCH_SCORE_WIN) break;
                if(!it->participatedInPairing)v+=1-it->matchScore;
            }
            adjusted.push_back(v);
        }
        vector<array<int,4>> values;
        for(const auto &p:t.players){
            int s=p.scoreWithoutAcceleration/5,bh=0,cut=999,vol=999,sum=0,low=9999,n=0;
            for(const auto &m:p.matches){
                int v=adjusted[m.opponent];
                if(m.gameWasPlayed){
                    int elo=t.players[m.opponent].rating;
                    sum+=elo;low=min(low,elo);n++;
                }else{
                    v=min(s,m.opponent==p.id ? int(t.playedRounds):v);
                    if(m.matchScore!=MATCH_SCORE_WIN)vol=min(vol,v);
                }
                bh+=v;cut=min(cut,v);
            }
            if(n==t.playedRounds && n>1){sum-=low;n--;}
            values.push_back({s,bh-(vol==999?cut:vol),bh,n?(sum+n/2)/n:0});
        }
        return values;
    }
    // Reapply direct encounter to the remaining group after a split.
    void direct(const Tournament &t,vector<int>::iterator first,vector<int>::iterator last){
        if(last-first<2)return;

        vector<int> score(f.count),upper(f.count);
        for(auto i=first;i!=last;++i){
            int missing=last-first-1;
            for(const Match &m:t.players[*i].matches){
                if(m.gameWasPlayed && find(first,last,m.opponent)!=last){
                    score[*i]+=m.matchScore;missing--;
                }
            }
            upper[*i]=score[*i]+2*missing;
        }
        stable_sort(first,last,[&](int i,int j){return score[i]>score[j];});
        for(auto i=first+1;i!=last;++i){
            int maxOther=0;
            for(auto j=i;j!=last;++j)maxOther=max(maxOther,upper[*j]);
            if(score[*(i-1)]>maxOther){
                direct(t,first,i);direct(t,i,last);return;
            }
        }
        shuffle(first,last,rng); // unresolved ties are decided by lot
    }
    void run(vector<vector<int>> &hist){
        Tournament t=f.start;
        while(t.playedRounds<t.expectedRounds){
            f.markAbsent(t);
            vector<Pair> pairs;
            if(t.playedRounds==f.start.playedRounds && !f.published.empty()){
                pairs=f.published;
            }else{
                auto next=f.pairings(t);
                pairs.assign(next.begin(),next.end());
            }
            // Reuse the final draw, resampling all results and the knockout.
            const bool finalRound=t.playedRounds+1==t.expectedRounds;
            for(int j=0;j<(finalRound ? f.branches : 1);j++){
                Tournament next=t;
                for(auto &p:pairs)play(next,p);
                ++next.playedRounds;
                for(auto &p:next.players)
                    if(p.matches.size()!=next.playedRounds)throw runtime_error("Missing player");
                if(finalRound) finish(next,hist);
                else t=move(next);
            }
            if(finalRound)return;
        }
        // Once the Swiss is over, retain the official order including all
        // tiebreaks and lots. Only the knockout can still change places.
        for(int j=0;j<f.branches;j++)knockout(f.finalSwissOrder,hist);
    }
    void finish(const Tournament &t,vector<vector<int>> &hist){
        auto k=keys(t);
        vector<int> order(f.count);
        iota(order.begin(),order.end(),0);
        sort(order.begin(),order.end(),[&](int i,int j){return k[i]>k[j];});
        for(auto i=order.begin();i!=order.end();){
            auto j=i+1;
            while(j!=order.end() && k[*j]==k[*i])++j;
            direct(t,i,j);i=j;
        }
        knockout(order,hist);
    }
    void knockout(const vector<int> &order,vector<vector<int>> &hist){
        int a=match(order[0],order[3]),b=match(order[1],order[2]);
        int winner=match(a,b);
        vector<int> ranks(f.count);
        for(int j=0;j<f.count;++j)ranks[order[j]]=j<4?3:j+1;
        ranks[a]=a==winner?1:2;ranks[b]=b==winner?1:2;
        for(int i=0;i<f.count;i++)hist[i][ranks[i]]++;
    }
};
int main(){
    Field f;f.read();
    Simulation check{f,mt19937_64(0)};
    for(auto &k:check.keys(f.start))cout<<k[0]<<' '<<k[1]<<' '<<k[2]<<' '<<k[3]<<'\n';
    if(f.start.playedRounds<f.start.expectedRounds){
        auto t=f.start;f.markAbsent(t);
        auto ps=f.pairings(t);int same=0;
        if(f.published.empty())f.published.assign(ps.begin(),ps.end());
        else{
            for(auto p:ps)for(auto q:f.published)if(p.white==q.white&&p.black==q.black)++same;
            cerr<<"Dutch vs published pairs incl. colours: "<<same<<"/"<<ps.size()<<endl;
        }
    }
    vector<vector<int>> totals(f.count,vector<int>(f.count+1));
    #pragma omp parallel
    {
        auto local=vector<vector<int>>(f.count,vector<int>(f.count+1));
        #pragma omp for schedule(dynamic,1)
        for(int j=0;j<f.paths;j++){
            Simulation sim{f,mt19937_64(20261230000ULL+1000000*f.count+j)};
            sim.run(local);
        }
        #pragma omp critical
        for(int i=0;i<f.count;i++)for(int j=1;j<=f.count;j++)totals[i][j]+=local[i][j];
    }
    for(auto &row:totals){
        for(int n:row)cout<<n<<' ';
        cout<<'\n';
    }
}
