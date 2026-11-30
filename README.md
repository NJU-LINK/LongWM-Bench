<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/icons/longwm-bench.png">
    <img src="docs/assets/icons/readme-globe.webp" width="410" alt="LongWM-Bench">
  </picture>
</p>
<p align="center">
  <img src="docs/assets/icons/readme-subtitle.png" width="580" alt="Benchmarking persistent and navigable worlds over long-horizon interaction">
</p>

<p align="center"><strong>NJU-LINK · HappyOyster · CASIA · HKUST</strong></p>

LongWM-Bench evaluates how interactive world models respond to navigation commands, remember places they revisit, and maintain a coherent scene over time. It contains **300 tasks** with target rollout durations of **60–180 seconds**. We evaluate **12 world models** on the same tasks.

<p align="center">
  <a href="https://arxiv.org/abs/2611.36088" style="display:inline-block; vertical-align:middle; line-height:0"><img src="https://img.shields.io/badge/arXiv-2611.36088-b31b1b.svg?style=flat" alt="arXiv | 2611.36088" height="20" style="display:block; pointer-events:none"></a>
  <a href="https://nju-link.github.io/LongWM-Bench/" style="display:inline-block; vertical-align:middle; line-height:0"><img src="https://img.shields.io/badge/Project-Page-4f7cba.svg?style=flat" alt="Project | Page" height="20" style="display:block; pointer-events:none"></a>
  <a href="https://huggingface.co/NJU-LINK" style="display:inline-block; vertical-align:middle; line-height:0"><img src="https://img.shields.io/badge/HuggingFace-Coming%20soon-f2bf49.svg?style=flat" alt="HuggingFace | Coming soon" height="20" style="display:block; pointer-events:none"></a>
  <a href="https://github.com/NJU-LINK/LongWM-Bench" style="display:inline-block; vertical-align:middle; line-height:0"><img src="https://img.shields.io/badge/GitHub-Code-24292f.svg?style=flat" alt="GitHub | Code" height="20" style="display:block; pointer-events:none"></a>
  <a href="https://nju-link.github.io/LongWM-Bench/#metric-guide" style="display:inline-block; vertical-align:middle; line-height:0"><img src="https://img.shields.io/badge/Docs-Usage-729367.svg?style=flat" alt="Docs | Usage" height="20" style="display:block; pointer-events:none"></a>
</p>

## Demo

<p align="center">
  <a href="https://nju-link.github.io/LongWM-Bench/assets/demo-progressive.mp4"><strong>Watch the demo video</strong></a>
</p>

![LongWM-Bench overview](docs/assets/figures/benchmark-overview-1600.webp)

## What We Evaluate

- **Complex control (150 tasks).** Models navigate through sequences of commands that include simultaneous inputs and repeated changes of direction.
- **Revisit memory (150 tasks).** Six trajectory families take models away from a waypoint and back to it, sometimes several times within one rollout.

The two suites are evaluated with 12 metrics across five visual dimensions.

<table>
  <thead><tr><th>Dimension</th><th>Metric</th><th>What it measures</th></tr></thead>
  <tbody>
    <tr><th scope="rowgroup" rowspan="2" align="left" valign="middle">Perceptual quality</th><td><strong>VQ</strong> · Visual Quality</td><td>Averages frame-level MUSIQ scores over the rollout.</td></tr>
    <tr><td><strong>DD</strong> · Dynamic Degree</td><td>Uses dense optical flow to measure motion from both the camera and the scene.</td></tr>
  </tbody>
  <tbody>
    <tr><th scope="rowgroup" rowspan="3" align="left" valign="middle">Temporal consistency</th><td><strong>JP</strong> · Jump-Based Continuity</td><td>Uses the strongest cut-like transition detected by TransNetV2 to score continuity.</td></tr>
    <tr><td><strong>SC</strong> · Subject Consistency</td><td>Compares the foreground subject with its appearance in nearby frames and at the start.</td></tr>
    <tr><td><strong>BC</strong> · Background Consistency</td><td>Compares the background across nearby frames and against the initial scene.</td></tr>
  </tbody>
  <tbody>
    <tr><th scope="rowgroup" rowspan="2" align="left" valign="middle">Revisit memory</th><td><strong>GMS</strong> · Global Memory Score</td><td>Compares each revisit with the first observation at the same waypoint using DINOv2 features. Longer intervals receive more weight.</td></tr>
    <tr><td><strong>LMS</strong> · Local Memory Score</td><td>Compares consecutive revisits to the same waypoint, beginning with the first and second revisits.</td></tr>
  </tbody>
  <tbody>
    <tr><th scope="rowgroup" rowspan="3" align="left" valign="middle">Physical and causal validity</th><td><strong>PC</strong> · Physical Causality</td><td>Checks scene-specific physical constraints such as gravity, support, and contact.</td></tr>
    <tr><td><strong>CC</strong> · Content Causality</td><td>Checks whether a visible cause produces the expected effect, such as drifting steam obscuring the shore.</td></tr>
    <tr><td><strong>EC</strong> · Evolution Consistency</td><td>Checks whether an ongoing event continues to unfold, such as waves repeatedly breaking and receding.</td></tr>
  </tbody>
  <tbody>
    <tr><th scope="rowgroup" rowspan="2" align="left" valign="middle">Action controllability</th><td><strong>TR</strong> · Translation Response</td><td>Checks whether the recovered camera displacement follows the commanded translation direction.</td></tr>
    <tr><td><strong>CR</strong> · Camera Rotation Response</td><td>Checks whether the camera turns far enough in the commanded yaw or pitch direction.</td></tr>
  </tbody>
</table>

For rollouts with sound, we report five supplementary audio metrics.

| Metric | What it measures |
| --- | --- |
| **AQ** · Audio Quality | Averages predicted production quality and content usefulness over the full audio track. |
| **IB** · ImageBind Similarity | Compares an action window's audio with its midpoint video frame for semantic alignment. |
| **SF** · Synchformer Offset | Estimates the absolute timing offset between sound and video. Smaller offsets indicate closer synchrony. |
| **AR** · Audio Realism | Rates acoustic texture, continuity, and signal integrity from the audio alone. |
| **AAC** · Action–Audio Correspondence | Checks whether audible events match visible actions within four-second windows. |

## Key Findings

1. **Models can lose directional accuracy late in long sequences of combined movement and turning commands.** When Echo-WM had to move and turn at the same time, its translation accuracy fell from 91.2% in the first stage to 64.6% in the final stage. On yaw-only commands, its rotation accuracy stayed at 100%.
2. **Across repeated visits to the same place, familiar objects can look different from one visit to the next.** In the construction-site example, some models preserved the white truck behind the fence across revisits. In other rollouts, the truck's appearance changed when the camera returned.
3. **Events often fail to unfold naturally over time in generated worlds.** After a balloon was released, it continued to rise in some rollouts and hung in midair in others. Across all 12 models, the highest Evolution Consistency score was 35.7/100.
4. **Sound can drift out of sync with the action over time.** In the latter half of some rollouts, sound effects fell out of step with visible actions. Other clips developed repetitive loops of synthetic sound.

See the full project page in [`docs/`](docs/) for side-by-side video examples, leaderboard results, metric analyses, and additional figures.

## Data and Evaluation Code

**Coming soon.** We expect to release the benchmark data and evaluation code in about two weeks (mid-December 2026).

## Citation

```bibtex
@misc{wang2026longwmbenchbenchmarkingpersistentnavigable,
      title={LongWM-Bench: Benchmarking Persistent and Navigable Worlds over Long-Horizon Interaction},
      author={Jiaming Wang and Yufei Chen and Jiangtao Wu and Zhiqi Bai and Ziming Pan and Yanghai Wang and Fangqi Zhu and Chengting Yu and Liangyu Yuan and Qinghe Wang and Jiaxin Xie and Wenbo Su and Zhaoxiang Zhang and Jiaheng Liu},
      year={2026},
      eprint={2611.36088},
      archivePrefix={arXiv},
      primaryClass={cs.CV},
      url={https://arxiv.org/abs/2611.36088},
}
```
