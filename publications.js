/**
 * Selected Publications Data — Long Ma, Ph.D.
 * To add a new paper, append an entry to SELECTED_PUBLICATIONS below.
 * For papers without a teaser PNG yet, set `image: null` and fill `placeholderVenue` / `placeholderTag`.
 */

const SELECTED_PUBLICATIONS = [
  {
    id: "ma2026bipa",
    year: 2026,
    title: "BiPA: Bilevel Prompt Adaptation for Underwater Instance Segmentation",
    authors: [
      { name: "Long Ma", self: true },
      { name: "Haoze Zheng" },
      { name: "Yuhang Mao" },
      { name: "Jinyuan Liu" },
      { name: "Chengpei Xu" },
      { name: "Xinwei Xue" },
      { name: "Yi Wang" },
      { name: "Xiangjian He" },
      { name: "Weimin Wang" }
    ],
    venueShort: "CVPR 2026",
    venueDetail: "pp. 10731–10740",
    metric: null,
    highlight: null,
    image: "images/paper-CVPR2026.png",
    links: {
      pdf: "https://openaccess.thecvf.com/content/CVPR2026/papers/Ma_BiPA_Bilevel_Prompt_Adaptation_for_Underwater_Instance_Segmentation_CVPR_2026_paper.pdf",
      supp: "https://openaccess.thecvf.com/content/CVPR2026/supplemental/Ma_BiPA_Bilevel_Prompt_CVPR_2026_supplemental.pdf",
      code: "https://github.com/ZeAstra/BiPA"
    },
    bibtex: `@inproceedings{ma2026bipa,
  title={BiPA: Bilevel prompt adaptation for underwater instance segmentation},
  author={Ma, Long and Zheng, Haoze and Mao, Yuhang and Liu, Jinyuan and Xu, Chengpei and Xue, Xinwei and Wang, Yi and He, Xiangjian and Wang, Weimin},
  booktitle={Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition},
  pages={10731--10740},
  year={2026}
}`
  },
  {
    id: "pei2026benchmarking",
    year: 2026,
    title: "Benchmarking Endoscopic Surgical Image Restoration and Beyond",
    authors: [
      { name: "Jialun Pei" },
      { name: "Diandian Guo" },
      { name: "Donghui Yang" },
      { name: "Zhixi Li" },
      { name: "Yuxin Feng" },
      { name: "Long Ma", self: true, corresponding: true },
      { name: "Bo Du" },
      { name: "Pheng-Ann Heng" }
    ],
    venueShort: "CVPR 2026",
    venueDetail: "pp. 37413–37422",
    metric: null,
    highlight: "Compute Transparency Champion Award",
    image: "images/paper-CVPR2026-1.png",
    links: {
      pdf: "https://openaccess.thecvf.com/content/CVPR2026/papers/Pei_Benchmarking_Endoscopic_Surgical_Image_Restoration_and_Beyond_CVPR_2026_paper.pdf",
      supp: "https://openaccess.thecvf.com/content/CVPR2026/supplemental/Pei_Benchmarking_Endoscopic_Surgical_CVPR_2026_supplemental.pdf",
      code: "https://github.com/PJLallen/Surgical-Image-Restoration"
    },
    bibtex: `@inproceedings{pei2026benchmarking,
  title={Benchmarking endoscopic surgical image restoration and beyond},
  author={Pei, Jialun and Guo, Diandian and Yang, Donghui and Li, Zhixi and Feng, Yuxin and Ma, Long and Du, Bo and Heng, Pheng-Ann},
  booktitle={Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition},
  pages={37413--37422},
  year={2026}
}`
  },
  {
    id: "ma2026practical",
    year: 2026,
    title: "Practical Exposure Correction via Compensation",
    authors: [
      { name: "Long Ma", self: true },
      { name: "Nan An" },
      { name: "Jinyuan Liu" },
      { name: "Xin Fan" },
      { name: "Zhongxuan Luo" },
      { name: "Deyu Meng" },
      { name: "Risheng Liu" }
    ],
    venueShort: "Science China Information Sciences 2026",
    venueDetail: "69(8): 182103",
    metric: "JCR-Q1 · IF: 8.1",
    highlight: null,
    image: "images/paper-SCIS2026.png",
    links: {
      pdf: "https://www.sciengine.com/doi/pdf/B70958DD590C4340818FB2DDDE720C2F",
      code: "https://github.com/vis-opt-group/PEC"
    },
    bibtex: `@article{ma2026practical,
  title={Practical exposure correction via compensation},
  author={Ma, Long and An, Nan and Liu, Jinyuan and Fan, Xin and Luo, Zhongxuan and Meng, Deyu and Liu, Risheng},
  journal={Science China Information Sciences},
  volume={69},
  number={8},
  pages={182103},
  year={2026},
  publisher={Springer}
}`
  },
  {
    id: "xue2026enhancing",
    year: 2026,
    title: "Enhancing Underwater Images via Resonant Fusion",
    authors: [
      { name: "Xinwei Xue" },
      { name: "Zimeng Xu" },
      { name: "Kaixin Wang" },
      { name: "Jincheng Yuan" },
      { name: "Jingchun Zhou" },
      { name: "Chengpei Xu" },
      { name: "Xiaoke Shang" },
      { name: "Long Ma", self: true, corresponding: true },
      { name: "Weimin Wang" }
    ],
    venueShort: "IEEE TIP 2026",
    venueDetail: "35: 2653–2668",
    metric: "JCR-Q1 · IF: 15.3",
    highlight: null,
    image: "images/paper-TIP2026.png",
    links: {
      pdf: "https://ieeexplore.ieee.org/document/11433528",
      code: "https://github.com/CircleQa/ReFu-main"
    },
    bibtex: `@article{xue2026enhancing,
  title={Enhancing underwater images via resonant fusion},
  author={Xue, Xinwei and Xu, Zimeng and Wang, Kaixin and Yuan, Jincheng and Zhou, Jingchun and Xu, Chengpei and Shang, Xiaoke and Ma, Long and Wang, Weimin},
  journal={IEEE Transactions on Image Processing},
  volume={35},
  pages={2653--2668},
  year={2026},
  publisher={IEEE}
}`
  },
  {
    id: "wang2026swg",
    year: 2026,
    title: "SWG-Fusion: Soft Weather-guided Multimodal Fusion with VLM-assistance for BEV Object Detection under Harsh Weather",
    authors: [
      { name: "Weimin Wang" },
      { name: "Ruifeng Nie" },
      { name: "Yingchi Liu" },
      { name: "Long Ma", self: true, corresponding: true },
      { name: "Chengpei Xu" },
      { name: "Qi Jia" },
      { name: "Yu Liu" },
      { name: "Na Lei" }
    ],
    venueShort: "Pattern Recognition 2026",
    venueDetail: "178: 113398",
    metric: "JCR-Q1 · IF: 9.1",
    highlight: null,
    image: "images/paper-PR2026.png",
    links: {
      pdf: "https://doi.org/10.1016/j.patcog.2026.113398",
      code: "https://github.com/dut-mdmu/SWG-Fusion"
    },
    bibtex: `@article{wang2026swg,
  title={SWG-Fusion: Soft weather-guided multimodal fusion with VLM-assistance for BEV object detection under harsh weather},
  author={Wang, Weimin and Nie, Ruifeng and Liu, Yingchi and Ma, Long and Xu, Chengpei and Jia, Qi and Liu, Yu and Lei, Na},
  journal={Pattern Recognition},
  volume={178},
  pages={113398},
  year={2026},
  publisher={Elsevier}
}`
  },
  {
    id: "ma2025learning",
    year: 2025,
    title: "Learning with Self-Calibrator for Fast and Robust Low-Light Image Enhancement",
    authors: [
      { name: "Long Ma", self: true },
      { name: "Tengyu Ma" },
      { name: "Chengpei Xu" },
      { name: "Jinyuan Liu" },
      { name: "Xin Fan" },
      { name: "Zhongxuan Luo" },
      { name: "Risheng Liu" }
    ],
    venueShort: "IEEE TPAMI 2025",
    venueDetail: "47(10): 9095–9112",
    metric: "JCR-Q1 · IF: 20.4",
    highlight: "ESI Highly Cited Paper",
    image: "images/paper-TPAMI2025.png",
    links: {
      pdf: "https://ieeexplore.ieee.org/document/11072373",
      code: "https://github.com/vis-opt-group/SCI"
    },
    bibtex: `@article{ma2025learning,
  title={Learning with self-calibrator for fast and robust low-light image enhancement},
  author={Ma, Long and Ma, Tengyu and Xu, Chengpei and Liu, Jinyuan and Fan, Xin and Luo, Zhongxuan and Liu, Risheng},
  journal={IEEE Transactions on Pattern Analysis and Machine Intelligence},
  volume={47},
  number={10},
  pages={9095--9112},
  year={2025},
  publisher={IEEE}
}`
  },
  {
    id: "ma2025bilevel",
    year: 2025,
    title: "Bilevel Fast Scene Adaptation for Low-Light Image Enhancement",
    authors: [
      { name: "Long Ma", self: true },
      { name: "Dian Jin" },
      { name: "Nan An" },
      { name: "Jinyuan Liu" },
      { name: "Xin Fan" },
      { name: "Zhongxuan Luo" },
      { name: "Risheng Liu" }
    ],
    venueShort: "IJCV 2025",
    venueDetail: "133(11): 8234–8252",
    metric: "JCR-Q1 · IF: 10.3",
    highlight: null,
    image: "images/paper-IJCV2025.png",
    links: {
      pdf: "https://link.springer.com/article/10.1007/s11263-023-01900-z",
      code: "https://github.com/vis-opt-group/BL"
    },
    bibtex: `@article{ma2025bilevel,
  title={Bilevel fast scene adaptation for low-light image enhancement},
  author={Ma, Long and Jin, Dian and An, Nan and Liu, Jinyuan and Fan, Xin and Luo, Zhongxuan and Liu, Risheng},
  journal={International Journal of Computer Vision},
  volume={133},
  number={11},
  pages={8234--8252},
  year={2025},
  publisher={Springer}
}`
  },
  {
    id: "ma2025coa",
    year: 2025,
    title: "CoA: Towards Real Image Dehazing via Compression-and-Adaptation",
    authors: [
      { name: "Long Ma", self: true },
      { name: "Yuxin Feng" },
      { name: "Yan Zhang" },
      { name: "Jinyuan Liu" },
      { name: "Weimin Wang" },
      { name: "Guang-Yong Chen" },
      { name: "Chengpei Xu" },
      { name: "Zhuo Su" }
    ],
    venueShort: "CVPR 2025",
    venueDetail: "pp. 11197–11206",
    metric: null,
    highlight: null,
    image: "images/paper-CVPR2025.png",
    links: {
      pdf: "https://openaccess.thecvf.com/content/CVPR2025/papers/Ma_CoA_Towards_Real_Image_Dehazing_via_Compression-and-Adaptation_CVPR_2025_paper.pdf",
      code: "https://github.com/fyxnl/COA"
    },
    bibtex: `@inproceedings{ma2025coa,
  title={CoA: Towards real image dehazing via compression-and-adaptation},
  author={Ma, Long and Feng, Yuxin and Zhang, Yan and Liu, Jinyuan and Wang, Weimin and Chen, Guang-Yong and Xu, Chengpei and Su, Zhuo},
  booktitle={Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition},
  pages={11197--11206},
  year={2025}
}`
  },
  {
    id: "xue2025degradation",
    year: 2025,
    title: "Degradation-Decoupled and Semantic-Aggregated Cross-space Fusion for Underwater Image Enhancement",
    authors: [
      { name: "Xinwei Xue" },
      { name: "Jincheng Yuan" },
      { name: "Tianjiao Ma" },
      { name: "Long Ma", self: true, corresponding: true },
      { name: "Qi Jia" },
      { name: "Jinjia Zhou" },
      { name: "Yi Wang" }
    ],
    venueShort: "Information Fusion 2025",
    venueDetail: "118: 102927",
    metric: "JCR-Q1 · IF: 17.4",
    highlight: null,
    image: "images/paper-IF2025.png",
    links: {
      pdf: "https://doi.org/10.1016/j.inffus.2024.102927"
    },
    bibtex: `@article{xue2025degradation,
  title={Degradation-decoupled and semantic-aggregated cross-space fusion for underwater image enhancement},
  author={Xue, Xinwei and Yuan, Jincheng and Ma, Tianjiao and Ma, Long and Jia, Qi and Zhou, Jinjia and Wang, Yi},
  journal={Information Fusion},
  volume={118},
  pages={102927},
  year={2025},
  publisher={Elsevier}
}`
  },
  {
    id: "xu2024seeing",
    year: 2024,
    title: "Seeing Text in the Dark: Algorithm and Benchmark",
    authors: [
      { name: "Chengpei Xu" },
      { name: "Hao Fu" },
      { name: "Long Ma", self: true, corresponding: true },
      { name: "Wenjing Jia" },
      { name: "Chengqi Zhang" },
      { name: "Feng Xia" },
      { name: "Xiaoyu Ai" },
      { name: "Binghao Li" },
      { name: "Wenjie Zhang" }
    ],
    venueShort: "ACM Multimedia 2024",
    venueDetail: "pp. 2870–2878",
    metric: null,
    highlight: null,
    image: "images/paper-ACMMM2024.png",
    links: {
      pdf: "https://dl.acm.org/doi/10.1145/3664647.3680728"
    },
    bibtex: `@inproceedings{xu2024seeing,
  title={Seeing text in the dark: Algorithm and benchmark},
  author={Xu, Chengpei and Fu, Hao and Ma, Long and Jia, Wenjing and Zhang, Chengqi and Xia, Feng and Ai, Xiaoyu and Li, Binghao and Zhang, Wenjie},
  booktitle={Proceedings of the 32nd ACM International Conference on Multimedia},
  pages={2870--2878},
  year={2024}
}`
  },
  {
    id: "ma2023low",
    year: 2023,
    title: "Low-Light Image Enhancement via Self-Reinforced Retinex Projection Model",
    authors: [
      { name: "Long Ma", self: true },
      { name: "Risheng Liu" },
      { name: "Yiyang Wang" },
      { name: "Xin Fan" },
      { name: "Zhongxuan Luo" }
    ],
    venueShort: "IEEE TMM 2023",
    venueDetail: "25: 3573–3586",
    metric: "JCR-Q1 · IF: 9.9",
    highlight: null,
    image: "images/paper-TMM2023.png",
    links: {
      pdf: "https://ieeexplore.ieee.org/document/9743313"
    },
    bibtex: `@article{ma2023low,
  title={Low-light image enhancement via self-reinforced Retinex projection model},
  author={Ma, Long and Liu, Risheng and Wang, Yiyang and Fan, Xin and Luo, Zhongxuan},
  journal={IEEE Transactions on Multimedia},
  volume={25},
  pages={3573--3586},
  year={2023},
  publisher={IEEE}
}`
  },
  {
    id: "ma2022toward",
    year: 2022,
    title: "Toward Fast, Flexible, and Robust Low-Light Image Enhancement",
    authors: [
      { name: "Long Ma", self: true },
      { name: "Tengyu Ma" },
      { name: "Risheng Liu" },
      { name: "Xin Fan" },
      { name: "Zhongxuan Luo" }
    ],
    venueShort: "CVPR 2022",
    venueDetail: "pp. 5637–5646",
    metric: null,
    highlight: "Oral",
    image: "images/paper-CVPR2022.png",
    links: {
      pdf: "https://openaccess.thecvf.com/content/CVPR2022/papers/Ma_Toward_Fast_Flexible_and_Robust_Low-Light_Image_Enhancement_CVPR_2022_paper.pdf",
      supp: "https://openaccess.thecvf.com/content/CVPR2022/supplemental/Ma_Toward_Fast_Flexible_CVPR_2022_supplemental.pdf",
      code: "https://github.com/vis-opt-group/SCI"
    },
    bibtex: `@inproceedings{ma2022toward,
  title={Toward fast, flexible, and robust low-light image enhancement},
  author={Ma, Long and Ma, Tengyu and Liu, Risheng and Fan, Xin and Luo, Zhongxuan},
  booktitle={Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition},
  pages={5637--5646},
  year={2022}
}`
  },
  {
    id: "ma2022learning",
    year: 2022,
    title: "Learning Deep Context-Sensitive Decomposition for Low-Light Image Enhancement",
    authors: [
      { name: "Long Ma", self: true },
      { name: "Risheng Liu" },
      { name: "Jiaao Zhang" },
      { name: "Xin Fan" },
      { name: "Zhongxuan Luo" }
    ],
    venueShort: "IEEE TNNLS 2022",
    venueDetail: "33(10): 5666–5680",
    metric: "JCR-Q1 · IF: 9.7",
    highlight: null,
    image: "images/paper-TNNLS2022.png",
    links: {
      pdf: "https://ieeexplore.ieee.org/document/9420270",
      code: "https://github.com/KarelZhang/CSDNet-CSDGAN"
    },
    bibtex: `@article{ma2022learning,
  title={Learning deep context-sensitive decomposition for low-light image enhancement},
  author={Ma, Long and Liu, Risheng and Zhang, Jiaao and Fan, Xin and Luo, Zhongxuan},
  journal={IEEE Transactions on Neural Networks and Learning Systems},
  volume={33},
  number={10},
  pages={5666--5680},
  year={2022},
  publisher={IEEE}
}`
  },
  {
    id: "xue2022best",
    year: 2022,
    title: "Best of Both Worlds: See and Understand Clearly in the Dark",
    authors: [
      { name: "Xinwei Xue" },
      { name: "Jia He" },
      { name: "Long Ma", self: true, corresponding: true },
      { name: "Yi Wang" },
      { name: "Xin Fan" },
      { name: "Risheng Liu" }
    ],
    venueShort: "ACM Multimedia 2022",
    venueDetail: "pp. 2154–2162",
    metric: null,
    highlight: null,
    image: "images/paper-ACMMM2022.png",
    links: {
      pdf: "https://dl.acm.org/doi/10.1145/3503161.3548259",
      code: "https://github.com/k914/contrastive-alternative-learning"
    },
    bibtex: `@inproceedings{xue2022best,
  title={Best of both worlds: See and understand clearly in the dark},
  author={Xue, Xinwei and He, Jia and Ma, Long and Wang, Yi and Fan, Xin and Liu, Risheng},
  booktitle={Proceedings of the 30th ACM International Conference on Multimedia},
  pages={2154--2162},
  year={2022}
}`
  }
];
