# Draws the profile tools/relief_profile.js samples: python3 tools/relief_profile.py profile.json out.png
import json, sys, matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
P = json.load(open(sys.argv[1]))
fig, ax = plt.subplots(figsize=(16, 6.2), dpi=110); fig.patch.set_facecolor('#181614'); ax.set_facecolor('#1e1c19')
KEEP = {'z1': [1, 5, 27, 30], 'z2': [7, 15, 27, 41, 45], 'z3': [11, 25, 36, 45], 'z5': [1, 6, 14], 'z6': [5, 14]}
cols = {'z1': '#a39274', 'z2': '#8f8a5c', 'z3': '#6f7a5a', 'z5': '#b0a27a', 'z6': '#7d8a8e'}
for leg in P:
    if leg.get('gap'):
        ax.axvspan(leg['at'], leg['at'] + 600, color='#2a2723'); ax.text(leg['at'] + 300, 240, leg['label'].replace(': ', ':\n'), color='#8a8070', ha='center', va='center', fontsize=9, family='DejaVu Serif'); continue
    d = [p[0] for p in leg['pts']]; h = [p[1] for p in leg['pts']]
    ax.fill_between(d, h, -5, color=cols[leg['zone']], alpha=0.35, lw=0); ax.plot(d, h, color=cols[leg['zone']], lw=1.6)
    wd = [p[0] for p in leg['pts'] if p[2]]; wh = [p[1] for p in leg['pts'] if p[2]]
    ax.scatter(wd, wh, s=2, color='#6f8e9c', zorder=3)
    ax.text((d[0] + d[-1]) / 2, max(h) + 58, leg['label'] + '\n' + leg['name'].split(' · ')[0], color='#e6dcc6', ha='center', fontsize=9.5, family='DejaVu Serif')
    for s in leg['stops']:
        if s['n'] in KEEP[leg['zone']]:
            j = KEEP[leg['zone']].index(s['n']); ax.plot([s['d']], [s['h']], 'o', ms=3.5, color='#efe4cc')
            ax.annotate(f"{s['name'].split(':')[0].split(' (')[0].split(',')[0][:24]}\n{s['h']:.0f} m", (s['d'], s['h']), xytext=(0, 12 + (j % 2) * 26), textcoords='offset points', color='#cfc3a8', fontsize=7.5, ha='center', family='DejaVu Sans', arrowprops=dict(arrowstyle='-', color='#5a544a', lw=0.6))
ax.set_xlim(0, 10700); ax.set_ylim(-5, 360)
ax.set_xlabel('distance along the way, in the zones\' own metres (the Chart legs drawn short)', color='#b9ad94', family='DejaVu Serif'); ax.set_ylabel('height above the sea (m)', color='#b9ad94', family='DejaVu Serif')
ax.tick_params(colors='#8d8370'); [s.set_color('#3a352f') for s in ax.spines.values()]
ax.grid(color='#2c2925', lw=0.6)
ax.set_title('The walk south, from the ledge to Wexhaven\'s quay: the ground under the road', color='#f0e6d0', family='DejaVu Serif', fontsize=14, loc='left')
fig.tight_layout(); fig.savefig(sys.argv[2], facecolor=fig.get_facecolor())
