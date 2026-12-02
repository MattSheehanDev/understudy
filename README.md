# understudy

The screen behind the art on the Samsung Frame. Night sky, world clocks, weather, and the app tiles.

![Home screen, with YouTube highlighted](docs/home.jpg)

The remote moves the highlight across the tiles.

![Home screen, with Starz highlighted](docs/focus.jpg)

The package id stays `FrmHome001`, so an install updates the app already on the TV. Signing certificates live in `~/SamsungCertificate/FrameHome` and are not in this repo.

```bash
tizen build-web -- .
tizen package -t wgt -s FrameHome -- .buildResult
cp ".buildResult/Frame Home.wgt" .buildResult/FrameHome.wgt
sdb connect <tv-ip>
tizen install -s <tv-ip>:26101 -n .buildResult/FrameHome.wgt
tizen run -s <tv-ip>:26101 -p FrmHome001.FrameHome
```
