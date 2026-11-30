<p align="center">
  <img src="docs/assets/icons/longwm-bench.png" width="290" alt="LongWM-Bench logo">
</p>

# LongWM-Bench: Benchmarking Persistent and Navigable Worlds over Long-Horizon Interaction

[**Paper (arXiv)**](https://arxiv.org/abs/2611.36088) · [**Project page**](https://nju-link.github.io/LongWM-Bench/) · [**Demo**](https://nju-link.github.io/LongWM-Bench/#demo) · [**Leaderboard**](https://nju-link.github.io/LongWM-Bench/#leaderboard) · [**BibTeX**](citation.bib)

Can an interactive world model follow a sequence of turns and translations, return to a place it visited a minute ago, and show what was there? LongWM-Bench tests these abilities across **300 tasks** with target rollout durations of **60–180 seconds**. The paper reports results for **12 interactive world models**.

## Data and evaluation code

**Coming soon.** We expect to release the benchmark data and evaluation code in about two weeks (mid-December 2026).

## What we evaluate

| Task suite | Tasks | What the model is asked to do |
| --- | ---: | --- |
| Complex control | 150 | Navigate through sustained sequences of commands, including simultaneous inputs and repeated changes of direction. |
| Revisit memory | 150 | Leave a waypoint and return to it after intervening actions. Six trajectory families test delayed and repeated visits. |

![Overview of the LongWM-Bench tasks and evaluation framework](docs/assets/figures/benchmark-overview-1600.webp)

We evaluate perceptual quality, temporal consistency, revisit memory, physical and causal validity, and action controllability. For example, the global memory score compares each return with the first observation at that waypoint, while the local memory score compares consecutive revisits. For action control, we measure how the camera translates and rotates in response to commands. Rollouts with sound also receive a supplementary audio evaluation. [Explore the metrics](https://nju-link.github.io/LongWM-Bench/#metric-guide)

## Results and examples

Across the 12 models, similar appearance-consistency scores can accompany large differences in revisit memory. Some models follow camera commands accurately even when the scene evolves implausibly. The project page pairs the scores with video examples, including repeated visits to the same laboratory and a pouring-tea scene scored question by question. [Compare models](https://nju-link.github.io/LongWM-Bench/#leaderboard) · [Watch the revisit example](https://nju-link.github.io/LongWM-Bench/#case-03) · [See the tea checklist](https://nju-link.github.io/LongWM-Bench/#case-pc)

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
