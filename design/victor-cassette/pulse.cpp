#include <cmath>
#include <algorithm>
#include <cstdio>
#include <cstdlib>
#include <vector>
using namespace std;
using P=void*;
extern "C"{
P cairo_image_surface_create(int,int,int),cairo_image_surface_create_from_png(const char*),cairo_create(P);
unsigned char* cairo_image_surface_get_data(P);
void cairo_surface_flush(P),cairo_surface_mark_dirty(P),cairo_set_source_rgba(P,double,double,double,double),cairo_set_source_surface(P,P,double,double),cairo_translate(P,double,double),cairo_scale(P,double,double),cairo_rotate(P,double),cairo_save(P),cairo_restore(P),cairo_paint(P),cairo_new_path(P),cairo_close_path(P),cairo_fill(P),cairo_stroke(P),cairo_set_line_width(P,double),cairo_arc(P,double,double,double,double,double),cairo_move_to(P,double,double),cairo_line_to(P,double,double),cairo_curve_to(P,double,double,double,double,double,double),cairo_rectangle(P,double,double,double,double),cairo_set_source(P,P),cairo_pattern_destroy(P),cairo_pattern_add_color_stop_rgba(P,double,double,double,double,double),cairo_surface_destroy(P),cairo_destroy(P);
P cairo_pattern_create_radial(double,double,double,double,double,double);
int cairo_surface_write_to_png(P,const char*);
}
P c,sp;const double pi=M_PI,T=2*pi;double t,b,power;
int ink=0x241e23,cream=0xffefcf,colors[]={0xffc54d,0xf44932,0x2a242a,0x53c1c5,0x9e422e};
void col(int h,double a=1){cairo_set_source_rgba(c,(h>>16)/255.,((h>>8)&255)/255.,(h&255)/255.,a);}
void mv(double x,double y){cairo_move_to(c,x,y);}void ln(double x,double y){cairo_line_to(c,x,y);}
void cv(double a,double b,double d,double e,double f,double g){cairo_curve_to(c,a,b,d,e,f,g);}
void st(double w){cairo_set_line_width(c,w);cairo_stroke(c);}
void circle(double x,double y,double r){cairo_new_path(c);cairo_arc(c,x,y,r,0,T);}
void disk(double x,double y,double r){circle(x,y,r);cairo_fill(c);}
void save(double x=0,double y=0,double a=0,double s=1){cairo_save(c);cairo_translate(c,x,y);cairo_rotate(c,a);cairo_scale(c,s,s);}
void end(){cairo_restore(c);}
void rect(double x,double y,double w,double h){cairo_rectangle(c,x,y,w,h);cairo_fill(c);}
double clamp1(double x){return max(0.,min(x,1.));}
double smooth(double x){x=clamp1(x);return x*x*(3-2*x);}
double kick(double x){x=x-floor(x);return exp(-6*x)*sin(pi*min(x*3.,1.));}
void spark(double x,double y,double r,double ang,int h){save(x,y,ang,r);col(h);mv(0,-1);for(int i=0;i<4;i++){cv(.09,-.21,.15,-.10,.78,0);cairo_rotate(c,pi/2);}cairo_fill(c);end();}
void note(double x,double y,double s,double a,bool pair,int h){
 save(x,y,a,s);col(h);
 for(int i=0;i<(pair?2:1);i++){save(i*34,-i*6);save(0,0,-.32);cairo_scale(c,1,.72);disk(0,0,14);end();rect(6,-49,7,49);end();}
 if(pair){mv(6,-49);ln(47,-56);ln(47,-42);ln(6,-35);cairo_fill(c);}
 else{mv(12,-49);cv(14,-37,40,-37,23,-15);cv(28,-30,14,-27,12,-31);cairo_fill(c);}
 end();
}
void reel(double x,double y,double phase){
 save(x,y,phase,1);col(0x0c0b10);disk(0,0,82);col(0x474143);circle(0,0,79);st(3);
 col(0x211f20);disk(0,0,70);col(cream,.94);disk(0,0,54);col(ink);disk(0,0,35);
 for(int j=0;j<6;j++){col(cream);rect(-6,-39,12,14);col(0x504444);disk(0,-46,4);cairo_rotate(c,T/6);}
 col(0x06070a);disk(0,0,19);end();
}
void wave(int sign){
 save(640,400,sign==1?0:pi);
 double wob=sin(T*t/3+sign)*25*power;
 // A stack of offset paths keeps the bands parallel through each bend.
 for(int k=0;k<5;k++){
  double w=60-24*k;
  col(colors[sign==1?k:4-k]);
  mv(-120,-10);cv(180,-10,300,-10,376,-124+wob);cv(478,-280+wob,535,-278+wob,737,-278+wob);
  st(2*w);
 }
 end();
}
void bands(int side){
 save(640,400,side==1?0:pi);
 double y=-205+power*(48*sin(T*t/3+side*1.8)+20*b),x=414+36*sin(t*T/3+side*1.5)*power;
 for(int k=0;k<5;k++){
  double d=k*43-86;col(colors[side==1?4-k:k]);mv(-100,55+d);ln(x-200,55+d);
  cv(x-5+d*.55,55+d,x-6+d*.64,y+d,x+166,y+d);ln(735,y+d);st(44);
 }
 for(int j=-2;j<=2;j++){
  col(ink,.89);double d=j*12;
  mv(80,88+d);cv(372,40+d,491,205+d+50*sin(T*t/3)*power,732,116+d);st(2.5);
 }
 end();
}
void draw(){
 power=smooth(t/.48)*smooth((6-t)/.55);
 b=kick(2*t)*power;
 auto bg=cairo_pattern_create_radial(579,358,95,580,358,833);
 cairo_pattern_add_color_stop_rgba(bg,0,1,.87,.53,1);cairo_pattern_add_color_stop_rgba(bg,1,1,.54,.14,1);cairo_set_source(c,bg);cairo_paint(c);cairo_pattern_destroy(bg);
 for(int i=0;i<2;i++){save(640,400,i*pi);col(cream,.48);for(int j=0;j<12;j++){circle(660,410,129+j*10+5*b);st(3);}end();}
 bands(1);bands(-1);
 for(int i=0;i<2;i++){
  double v=sin(T*t/3+i*pi)*power;
  note(i?1084:155,(i?560:245)+v*22,1.05+b*.12,(i?.28:-.29)+v*.14,true,ink);
  note(i?1175:235,(i?482:154)-v*15,.8+.21*b,i?.41:.22,false,ink);
  spark(i?1025:289,(i?675:90)+18*v,36+10*b,v*.27,cream);
  spark(i?1170:73,(i?650:326)-12*v,18+9*b,.15+v*.3,cream);
 }
 double s=.525+.022*power+.011*b;double angle=-.145+.04*sin(T*t/3)*power+.025*b;
 double x=640+11*sin(T*t/3)*power,y=408-17*power-10*b+6*cos(T*t/3)*power;
 save(645,722,0,1);cairo_scale(c,1,.11);auto sh=cairo_pattern_create_radial(0,0,0,0,0,365);cairo_pattern_add_color_stop_rgba(sh,0,.25,.07,.025,.32-.08*power);cairo_pattern_add_color_stop_rgba(sh,1,.25,.07,.025,0);cairo_set_source(c,sh);disk(0,0,365);cairo_pattern_destroy(sh);end();
 save(x,y,angle,s);cairo_translate(c,-790,-498);
 cairo_set_source_surface(c,sp,0,0);cairo_paint(c);
 double phase=(t/6-sin(t*T/6)/T)*T*3;
 reel(481,452,phase);reel(1096,452,phase+.34);
 col(0x0f1010);rect(657,410,261,91);
 for(int j=0;j<19;j++){
  double v=.45+.25*cos(j*.47+t*T*2)+.15*sin(j*.75-t*T*3)+.13*sin(j*1.64+t*T*4);
  int n=1+round(8*power*clamp1(v+b*.45));for(int k=0;k<n;k++){col(k>=7?0xff5742:k>=4?0xffc554:0x6bd7d1);rect(667+j*13,487-k*9,9,6);}
 }
 end();
}
int main(int argc,char**argv){
 sp=cairo_image_surface_create_from_png("speaker.png");P surface=cairo_image_surface_create(0,1280,800);c=cairo_create(surface);
 vector<int> grain(1280*800);for(auto&g:grain)g=rand()%19-9;
 for(int i=0;i<180;i++){
 if(argc>1&&i!=atoi(argv[1]))continue;
 t=i/30.;draw();cairo_surface_flush(surface);auto buf=cairo_image_surface_get_data(surface);
 for(int j=0;j<1280*800;j++)for(int k=0;k<3;k++){int a=j*4+k;buf[a]=max(0,min(255,buf[a]+grain[j]));}
 cairo_surface_mark_dirty(surface);
 if(argc>1)cairo_surface_write_to_png(surface,"look.png");else fwrite(buf,4,1280*800,stdout);
 }
}
