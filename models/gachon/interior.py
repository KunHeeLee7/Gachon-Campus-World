# Ground floor, looking from the lawn toward the rear glazing.
palette.update(Ash='bd8c59',Deck='916542',Quartz='ebe8df',Green='479959',Tactile='e2ac32',Steel='a6aaa9',Skyglass='abc8dc',Blue='1354a0',Metal='916442')
def B(k,x,z,h,w,d,H): box(k,x,h,-z,w,H,d)
def wall(x,z,w,d,H=4.25):
    B('Travertine',x,z,H/2,w,d,H)
    B('Shadow',x,z,.137,w+.035,d+.035,.105)
def lamp(x,z,y):B('Light',x,z,y,.24,.24,.045)
B('Porcelain',0,1.5,-.04,24,15,.24)
B('Deck',0,14.5,0,24,11,.16)
B('Porcelain',0,22,-.04,24,4,.24)
B('Linen',0,4.5,8.29,24,9,.22)
B('Linen',0,16.5,12.55,24,15,.25)
for i in range(133):B('Ash',i*.18-11.88,4.5,8.1,.066,9,.27)
for x in range(-10,11,2):
    for z in (2,5,8):lamp(x,z,7.94)
    for z in (11,15,18):lamp(x,z,12.38)
for x in range(-11,12):
    for h in (.92,5.04,9.19):
        B('Aluminum',x,23.86,h+1.51,.074,.14,3.05)
for i in range(3):
    h=4.14*i
    B('Skyglass',0,24,h+2.37,24,.13,3.42)
    B('Linen',0,23.75,h+.46,24,.46,.76)
    for s in (-1,1):wall(s*5,21.42,1.08,1.12,12.44) if i==0 else None
    if i<2:
        B('Linen',0,21.73,h+3.93,24,4.54,.45)
        B('Clear',0,19.43,h+4.78,24,.04,1.24)
        B('Bronze',0,19.39,h+5.39,24,.09,.07)
        for j in range(-6,7):B('Aluminum',j*1.9,19.43,h+4.75,.05,.07,1.2)
        for j in range(8):B('Ash',0,19.39,h+4.03+.092*j,24,.19,.078)
        for j in range(-5,6):lamp(j*2,20.18,h+3.67)
for s in (-1,1):
    wall(11.99*s,16.5,.28,15,12.5)
    wall(11.99*s,1.12,.28,2.24,8.2)
    B('Travertine',s*12,5.63,6.22,.28,6.8,4.05)
    wall(4.34*s,1.53,1.04,1.18,8.2)
    wall(6*s,9.1,1.11,1.25,12.5)
    B('Linen',s*8.9,9.15,10.35,6.2,.45,4.4)
    B('Shadow',s*11.77,13.5,2.65,.13,4.7,2.74)
    for x in (2.98,3.02):
        for y in (1.04,1.16):B('Blue',x*s,-.23,y,1.92,.02,.073)
    B('Tactile',s*8,4.48,.093,.32,8.95,.03)
    B('Signage',s*8,-.53,3.32,.68,.09,.34)
B('Tactile',0,6.6,.094,63,.31,.026)
B('Shadow',0,20.54,.21,2.52,1.08,.26)
B('Metal',0,20.68,.77,2.28,.51,.12)
# The ends of both corridors and the vertical circulation cores are estimates.
for s in (-1,1):
    B('Porcelain',s*23,5.62,-.04,22,6.8,.24)
    B('Linen',s*23,5.62,4.3,22,6.8,.25)
    for i in range(11):
        for z in (3.5,7.9):lamp((13+i*2)*s,z,4.13)
    wall(s*18,9.1,12,.2)
    wall(s*30.8,9.1,6.4,.2)
    wall(s*34,5.62,.25,6.8)
    B('Skyglass',s*33.8,5.6,2.25,.12,4.8,3.65)
    for j in range(5):B('Aluminum',s*33.7,3.2+j*1.2,2.2,.09,.07,3.7)
    if s==1:wall(s*23,2.16,22,.21)
    for x in (16.6,20.2):
        B('Shadow',x*s,8.91,1.43,2.38,.24,2.73)
        for j in (-1,1):
            B('Steel',x*s+j*.475,8.756,1.32,.94,.09,2.45)
            B('Aluminum',x*s+j*1.068,8.71,1.45,.185,.22,2.72)
        B('Bronze',s*x,8.74,2.68,2.05,.2,.22)
        B('Shadow',s*x,8.87,3.14,.74,.13,.34)
        B('Steel',s*x,8.64,.095,2.1,.4,.027)
    B('Steel',18.4*s,8.92,1.37,.27,.16,.8)
    for h in (1.25,1.48):B('Light',18.4*s,8.82,h,.085,.04,.083)
    # switchback stairs to a half landing only
    wall(23.94*s,12.1,.2,6.1,5.8)
    wall(27.68*s,12.1,.2,6.1,5.8)
    wall(25.8*s,15.09,3.72,.18,5.8)
    B('Linen',25.8*s,12.05,5.83,3.74,6.1,.2)
    B('Quartz',25.8*s,13.97,1.76,3.7,2.08,.34)
    for j in range(12):
        z=9.16+j*.328
        h=.08+(j+1)*1.85/12
        B('Quartz',24.94*s,z,h/2,1.8,.33,h)
        B('Shadow',24.94*s,z-.132,h+.002,1.79,.032,.009)
        B('Quartz',26.78*s,z,3.78-j*1.85/12-.09,1.78,.33,.18)
        if j%2==0:B('Steel',25.86*s,z,h+.47,.055,.055,.94)
    for x in (24.12,25.86):
        box('Steel',x*s,2.02,-10.96,.078,.076,4.35,.44)
    B('Steel',25.85*s,13.04,2.29,.06,.06,1.15)
    lamp(25.9*s,13.8,5.7)
    # Entrance to the wing and wayfinding
    B('Signage',s*13.1,5.7,3.54,.13,3.8,.54)
    for z in (4.35,7.05):B('Aluminum',s*13.1,z,3.95,.045,.04,.42)
# Lagom VR enlargement: green double-sided seating, pale grid, window chairs.
B('Deck',-23,2.61,.017,22,5.24,.16)
wall(-12.1,1.08,.22,2.22)
B('Linen',-23,1.08,4.3,22,2.27,.25)
for i in range(12):
    B('Skyglass',-13-i*1.8,.41,2.06,1.73,.16,3.93)
for x in (-14,-19,-24,-29,-32):
    B('Green',x,3.43,.42,2.66,1.58,.53)
    B('Green',x,3.43,.88,2.6,.38,.57)
    for dx in (-1,1):
        B('Bronze',x+dx,3.43,.17,.08,1.4,.17)
        B('Light',x+dx*.55,3.43,2.88,.16,.16,.16)
        B('Steel',x+dx*.55,3.43,3.53,.02,.02,1.28)
    B('Linen',x,1.37,.87,1.4,.55,.095)
    B('Steel',x,1.37,.47,.09,.09,.79)
    B('Cushion',x,2,.52,.61,.55,.14)
    B('Cushion',x,2.24,.84,.62,.09,.58)
    B('Steel',x,2,.32,.07,.07,.46)
for j in range(109):B('Linen',-12.1-j*.2,2.64,4.05,.027,4.95,.12)
for j in range(25):B('Linen',-23,.21+j*.2,4.05,22,.027,.12)
B('Shadow',-13.8,8.51,1.19,.81,.61,2.22)
B('Signage',-13.8,8.18,1.52,.73,.07,1.26)
B('Linen',-13.8,8.19,.59,.57,.06,.4)
for s in (-1,1):
    B('Porcelain',s*25.8,12,-.04,3.8,6.2,.24)
    box('Quartz',s*26.78,2.59,-10.97,1.8,.27,4.33,-.44)
    wall(s*26.82,11,1.78,4,1.49)
    B('Linen',s*26.8,9.04,2.59,1.8,.16,2.32)
    B('Linen',s*8.9,9.11,6.23,6.23,.35,4.2)
    B('Clear',s*8.9,8.9,6.31,5.07,.1,2.68)
    for j in range(3):B('Aluminum',s*(7+j*1.91),8.81,6.31,.08,.08,2.63)
B('Linen',0,9.1,10.35,12,.32,4.44)
