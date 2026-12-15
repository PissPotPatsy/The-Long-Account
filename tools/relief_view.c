// An oblique view of a zone's ground, drawn column by column from the front back (a height-field renderer).
// tools/relief_pictures.py builds the colour and calls it. Build: gcc -O3 -march=native -ffast-math -o relief_view relief_view.c -lm
// usage: relief_view nx ny heights.f32 colour.rgb out.ppm W H cam_x cam_y cam_h pitch scale exag dist sky_r sky_g sky_b yaw
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
static int nx, ny; static float *H; static unsigned char *C;
static float hget(float x, float y) { if (x < 0) x = 0; if (y < 0) y = 0; if (x > nx - 1.001f) x = nx - 1.001f; if (y > ny - 1.001f) y = ny - 1.001f;
  int i = (int)x, j = (int)y; float fx = x - i, fy = y - j; float a = H[j * nx + i], b = H[j * nx + i + 1], c = H[(j + 1) * nx + i], d = H[(j + 1) * nx + i + 1];
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; }
static void cget(float x, float y, float *o) { if (x < 0) x = 0; if (y < 0) y = 0; if (x > nx - 1.001f) x = nx - 1.001f; if (y > ny - 1.001f) y = ny - 1.001f;
  int i = (int)x, j = (int)y; float fx = x - i, fy = y - j; for (int k = 0; k < 3; k++) { float a = C[(j * nx + i) * 3 + k], b = C[(j * nx + i + 1) * 3 + k], c = C[((j + 1) * nx + i) * 3 + k], d = C[((j + 1) * nx + i + 1) * 3 + k];
    o[k] = a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; } }
int main(int argc, char **argv) {
  if (argc < 19) { fprintf(stderr, "args\n"); return 1; }
  nx = atoi(argv[1]); ny = atoi(argv[2]); int W = atoi(argv[6]), Hh = atoi(argv[7]);
  float cx = atof(argv[8]), cy = atof(argv[9]), ch = atof(argv[10]), pitch = atof(argv[11]), scale = atof(argv[12]), exag = atof(argv[13]), dist = atof(argv[14]);
  float sky[3] = { atof(argv[15]), atof(argv[16]), atof(argv[17]) }, yaw = atof(argv[18]), hbase = argc > 19 ? atof(argv[19]) : -1e9;
  H = malloc(sizeof(float) * nx * ny); C = malloc(nx * ny * 3);
  FILE *f = fopen(argv[3], "rb"); fread(H, sizeof(float), nx * ny, f); fclose(f); f = fopen(argv[4], "rb"); fread(C, 1, nx * ny * 3, f); fclose(f);
  for (int i = 0; i < nx * ny; i++) H[i] *= exag;
  unsigned char *img = malloc(W * Hh * 3); float *ybuf = malloc(sizeof(float) * W);
  for (int y = 0; y < Hh; y++) for (int x = 0; x < W; x++) { float t = (float)y / Hh; for (int k = 0; k < 3; k++) img[(y * W + x) * 3 + k] = (unsigned char)fminf(255, sky[k] * (0.72f + 0.45f * t)); }
  for (int x = 0; x < W; x++) ybuf[x] = Hh;
  float sy = sinf(yaw), cyw = cosf(yaw), horizon = Hh * pitch;
  float dz = 0.5f; float col[3];
  for (float z = 1.0f; z < dist; z += dz) {
    float half = z * 0.5f;      // the view's half width at this depth
    for (int x = 0; x < W; x++) {
      float u = -half + 2 * half * x / (W - 1);
      float px = cx + cyw * u + sy * z, py = cy - cyw * z + sy * u;      // forward is north (y decreasing), turned by yaw
      if (px < 0 || py < 0 || px > nx - 1 || py > ny - 1) continue;
      float h = hget(px, py), sv = (ch - h) / z * scale + horizon;
      if (sv < ybuf[x]) { cget(px, py, col); float fog = fminf(1.0f, powf(z / dist, 1.6f) * 0.85f); int first = ybuf[x] >= Hh; float bsv = (ch - hbase) / z * scale + horizon; if (first && bsv < ybuf[x]) ybuf[x] = bsv < sv ? sv : bsv;
        int y0 = sv < 0 ? 0 : (int)sv; for (int y = y0; y < (int)ybuf[x]; y++) { unsigned char *p = img + (y * W + x) * 3;
          if (first && y > y0 + 1) { float t = fminf(1.0f, (y - y0) / 160.0f); float s[3] = { 52 - 18 * t, 46 - 16 * t, 40 - 14 * t }; for (int k = 0; k < 3; k++) p[k] = (unsigned char)s[k]; }      // the block's cut side: earth, darkening down
          else for (int k = 0; k < 3; k++) p[k] = (unsigned char)(col[k] * (1 - fog) + sky[k] * fog); }
        ybuf[x] = sv; } }
    if (z > 60) dz = 0.5f + z * 0.004f; }
  f = fopen(argv[5], "wb"); fprintf(f, "P6 %d %d 255\n", W, Hh); fwrite(img, 1, W * Hh * 3, f); fclose(f); return 0; }
