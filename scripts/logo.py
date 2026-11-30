# Draws the site logo (assets/logo.png, 32x32) in the Tiny Dungeon palette: a torch-lit wooden door in a stone wall.
# Run: python3 scripts/logo.py  (then the base64 goes into index.html as the favicon and header logo)
from PIL import Image
import math
K={'A':'#3f2631','B':'#8b9bb4','C':'#eaa56c','D':'#c0cbdc','E':'#262b44','F':'#763b36','G':'#52607c','H':'#bd6c4a','I':'#cf8254','J':'#f7c282','K':'#ffffff','M':'#e84537','N':'#e19a65','O':'#ff706d','R':'#5a6988','W':'#e4edf9','X':'#feae34','Y':'#fec99c','Z':'#fee761','a':'#aab7cc'}
N=32
g=[['.']*N for _ in range(N)]
def s(x,y,c):
    if 0<=x<N and 0<=y<N: g[y][x]=c
# wall: bricks 6x4 offset rows, mortar B, brick face D with W top highlight
FLOOR=27
for y in range(FLOOR):
    row=y//4; off=3 if row%2 else 0
    for x in range(N):
        if y%4==3: s(x,y,'B'); continue
        if (x+off)%7==6: s(x,y,'B'); continue
        s(x,y,'W' if y%4==0 else 'D')
# floor
for y in range(FLOOR,N):
    for x in range(N):
        s(x,y,'J' if y==FLOOR else ('N' if (y-FLOOR)%3==0 or (x+(y//3)*4)%8==0 else 'C'))
# door: arch centred
cx=16; L,R=9,22; top=7; r=(R-L+1)/2; acy=top+r
def inside(x,y,pad=0):
    if x<L-pad or x>R+pad or y>FLOOR-1: return False
    if y>=acy: return True
    return (x+0.5-cx)**2+(y+0.5-acy)**2 <= (r+pad)**2
# stone frame ring
for y in range(N):
    for x in range(N):
        if inside(x,y,3) and not inside(x,y,0): s(x,y,'A' if not inside(x,y,2) else ('W' if (y<acy and ((x+y)%5==0)) else 'a'))
# frame block joints
for y in range(N):
    for x in range(N):
        if inside(x,y,2) and not inside(x,y,0):
            ang=math.atan2(y+0.5-acy,x+0.5-cx)
            if y<acy and abs((math.degrees(ang)+180)%30-15)<2: s(x,y,'B')
            if y>=acy and (y-int(acy))%5==0: s(x,y,'B')
# door planks
for y in range(N):
    for x in range(N):
        if inside(x,y):
            px=(x-L)%4
            c='F' if px==3 else ('J' if px==0 else ('I' if ((x-L)//4)%2==0 else 'H'))
            if not inside(x,y-1): c='A'
            s(x,y,c)
# outline door edge
for y in range(N):
    for x in range(N):
        if inside(x,y) and (not inside(x-1,y) or not inside(x+1,y)): s(x,y,'A')
# hinges (straps)
for hy in (15,22):
    for x in range(L,R-3):
        s(x,hy,'E'); s(x,hy+1,'G')
    s(R-4,hy,'G'); s(R-4,hy+1,'E')
    for x in range(L+1,R-3,3): s(x,hy,'R')
# handle ring
for (x,y) in [(19,17),(20,17),(18,18),(21,18),(18,19),(21,19),(19,20),(20,20)]: s(x,y,'X')
s(19,18,'Z'); s(20,19,'F')
# torch on the left
tx=4
for y in range(12,15): s(tx,y,'F'); s(tx+1,y,'H')
for x in range(tx-1,tx+3): s(x,15,'G'); s(x,16,'A')
s(tx-1,14,'G'); s(tx+2,14,'G')
s(tx,11,'E'); s(tx+1,11,'E')
flame={(tx,10):'X',(tx+1,10):'X',(tx-1,9):'M',(tx,9):'Z',(tx+1,9):'Z',(tx+2,9):'M',(tx,8):'Z',(tx+1,8):'K',(tx-1,8):'X',(tx+2,8):'X',(tx,7):'X',(tx+1,7):'Z',(tx+1,6):'X',(tx,6):'M',(tx+1,5):'O'}
for (x,y),c in flame.items(): s(x,y,c)
# warm glow on nearby bricks
for y in range(1,22):
    for x in range(0,10):
        d=math.hypot(x-tx-0.5,y-8)
        if g[y][x] in 'DW' and d<3.6: g[y][x]='Y'

# shadow where wall meets floor
for x in range(N):
    if g[FLOOR-1][x] in 'DWBYJ': g[FLOOR-1][x]='B' if g[FLOOR-1][x]!='B' else 'G'
# keystone
for (x,y),c in {(15,3):'A',(16,3):'A',(15,4):'W',(16,4):'W',(15,5):'a',(16,5):'a',(14,4):'A',(17,4):'A',(14,5):'A',(17,5):'A'}.items(): s(x,y,c)
# little barred window in the door
for y in range(10,13):
    for x in range(14,19): s(x,y,'E')
for x in range(13,20): s(x,9,'A'); s(x,13,'A')
for y in range(9,14): s(13,y,'A'); s(19,y,'A')
for y in range(10,13): s(16,y,'G')
s(14,10,'R'); s(18,10,'R')
# studs on the straps
for hy in (15,22):
    for x in range(L+2,R-4,3): s(x,hy,'a')
# small step / threshold
for x in range(L-1,R+2): s(x,FLOOR,'a'); s(x,FLOOR+1,'B')
s(L-2,FLOOR,'A'); s(R+2,FLOOR,'A')
# outer border
for i in range(N): s(i,0,'A'); s(i,N-1,'A'); s(0,i,'A'); s(N-1,i,'A')
for (x,y) in [(0,0),(N-1,0),(0,N-1),(N-1,N-1)]: g[y][x]='.'
s(1,1,'A'); s(N-2,1,'A'); s(1,N-2,'A'); s(N-2,N-2,'A')
im=Image.new('RGBA',(N,N))
for y in range(N):
    for x in range(N):
        c=g[y][x]; 
        if c!='.': im.putpixel((x,y),tuple(int(K[c][i:i+2],16) for i in (1,3,5))+(255,))
im.save('assets/logo.png'); im.resize((320,320),Image.NEAREST).save('/tmp/logo_big.png')
open('/tmp/logo_grid.txt','w').write('\n'.join(''.join(r) for r in g))
# favicon set, scaled up with hard pixels
big = lambda n: im.resize((n, n), Image.NEAREST)
big(64).save('assets/favicon.ico', sizes=[(32, 32), (64, 64)])
big(192).save('assets/apple-touch-icon.png')
big(64).save('assets/favicon.png')
