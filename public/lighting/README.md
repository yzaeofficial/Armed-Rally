# Optional lighting data

High-quality lighting can load `woods_grid.json` when present. The expected schema is:

```json
{
  "version": 1,
  "origin": [0, 0, 0],
  "cellSize": 4,
  "dims": [2, 2, 2],
  "coefficients": "base64 encoded Float32Array"
}
```

The float array contains 27 values per probe (nine spherical-harmonic coefficients, each with RGB), with X changing fastest, then Y, then Z. If the file is absent or invalid, the renderer keeps its hemisphere and ambient-light fallback.
