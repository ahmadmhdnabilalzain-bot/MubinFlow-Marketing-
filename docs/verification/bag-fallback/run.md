# The café bag missing at 1440 (24 December)

The home page built and opened at 1440x900 with the software renderer
(SwiftShader), scrolled to the end of the story, the scene state printed.

Unloaded: `form=full reason=full frames=209 steps=0`, the bag is drawn.

Processor slowed 20 times:

```
before: form=static why=slow frames=30 canvas=false posterOpacity=0
after:  form=static why=slow frames=30 canvas=false posterOpacity=1
```

So two things. The slow renderer makes the scene give up its canvas,
which is the intended step-down. The fault was ours: the mount left
`data-ready` set, the page hides its poster while that is set, and the
stage was empty. Test: `packages/site-runtime/tests/mount-fallback.test.ts`.
A real slow or weak device would have seen the same empty stage.
