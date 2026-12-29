# Jaw geometry

BodyParts3D / Anatomography, © The Database Center for Life Science (DBCLS). Adapted by OrganUI. The file jaw.bin.gz and model renders are shared under [CC BY-SA 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en). Preserve this credit and share-alike notice with further adaptations. No endorsement is implied.

- [OrganUI original mesh](https://github.com/organui/teeth-3d/blob/main/public/models/teeth.glb)
- [OrganUI model provenance and full FMA list](https://github.com/organui/teeth-3d/blob/main/docs/MODEL_PROVENANCE.md)

Source version 4.3, 28 individual permanent teeth, both maxillae and mandible. For this site the meshopt-compressed GLB was decoded offline with meshoptimizer 0.24.0. The gum meshes were omitted. Node transformations were applied to positions. Vertex buffers were merged, quantized and packed with indexed triangles into one gzip stream. No third-party decoder ships in the site.

Little-endian payload begins with a 32-bit vertex count (30032). Each 10-byte vertex contains three signed 16-bit coordinates multiplied by 16000, three signed normalized 8-bit normals, then an unsigned group byte (upper teeth 0, lower teeth 1, maxilla 2, mandible 3). The remaining unsigned 16-bit indices address 119232 tooth indices followed by 48294 bone indices. Update the reader and draw ranges together if geometry changes. The viewer adds a small jaw separation for visibility.

The generated opening illustration is a separate work. The model is educational and includes no patient records.
