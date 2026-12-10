# Cinema 4D -> Photomedia Web 3D (.glb) Drop-in Folder

To replace any built-in interactive 3D model on the Photomedia website with your own Cinema 4D export:

1. In Cinema 4D, go to: File -> Export -> glTF (*.gltf, *.glb)
2. Choose format: Binary (.glb) and enable "Embed Textures".
3. Save the exported file into this folder (`public/models/`) using one of these exact names:
   - cinema-camera.glb
   - graduation-cap.glb
   - wedding-rings.glb
   - commercial-clapper.glb
   - aerial-drone.glb
   - cloud-vault.glb

4. Commit & push (`git add -A; git commit -m "Add C4D GLB models"; git push`).
The website will automatically load and display your Cinema 4D .glb model with full 360-degree mouse rotation and studio PBR lighting!
