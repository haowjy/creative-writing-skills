# Blender Around a Mock

Open this when the author wants to work on a mock by hand, or grey figures aren't
enough. None of these steps has been tried with the kit yet.

- **Open a mock in Blender.** Save it from the scene file with
  `await ba.session.save({ path: '/absolute/mock.blend' })` after `S.finish()`,
  then open it in Blender 5.3 or later. It's good for looking around and trying
  camera positions. Every body part and camera has a key on every frame, so make
  lasting changes in the scene file.
- **Try cameras by hand.** Add cameras and switch between them at a frame with
  [Bind Camera to Markers](https://docs.blender.org/manual/en/latest/animation/markers.html).
  Then copy the position and focal length you liked back into `S.shots`.
- **Draw over it.** Blender's
  [storyboarding template](https://docs.blender.org/manual/en/latest/video_editing/storyboarding/index.html)
  has Grease Pencil drawing for faces, hands and expression, which the figures
  can't show.
- **Use better figures.** Quaternius's
  [Universal Base Characters](https://quaternius.com/packs/universalbasecharacters.html)
  are rigged, CC0, and come as glTF and FBX. `ba asset.import` reads glTF. The kit
  poses only its own figures, so an imported one needs its own animation. Do this
  after the grey version works, and only if the author wants the look.
