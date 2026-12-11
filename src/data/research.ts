import { researchExperience } from "./cvContent";
import type { ArtifactLink, Localized } from "./artifacts";

export type ResearchItem = {
  id: string;
  featured: boolean;
  order: number;
  period: Localized;
  status?: Localized;
  title: Localized;
  context: Localized;
  summary: Localized;
  highlights?: Localized[];
  tags: Localized<string[]>;
  links?: ArtifactLink[];
};

const { neutronStars, swift } = researchExperience;

export const research: ResearchItem[] = [
  {
    id: "continuous-gw-neutron-stars",
    featured: true,
    order: 1,
    period: neutronStars.date,
    status: { en: "Under submission", "zh-cn": "投稿中", "zh-hk": "投稿中" },
    title: neutronStars.project,
    context: neutronStars.meta,
    summary: {
      en: "I model continuous gravitational waves from tilted, magnetized neutron stars and examine how rapid rotation affects their signal amplitude.",
      "zh-cn": "建立倾斜磁化中子星的连续引力波模型，研究快速自转对信号振幅的影响。",
      "zh-hk": "建立傾斜磁化中子星的連續引力波模型，研究快速自轉對訊號振幅的影響。",
    },
    highlights: neutronStars.bullets.slice(1),
    tags: {
      en: ["Continuous gravitational waves", "Neutron stars"],
      "zh-cn": ["连续引力波", "中子星"],
      "zh-hk": ["連續引力波", "中子星"],
    },
  },
  {
    id: "swift-j1727-xray-polarimetry",
    featured: true,
    order: 2,
    period: swift.date,
    status: swift.title,
    title: swift.project,
    context: swift.meta,
    summary: {
      en: "I used IXPE polarimetry across the hard-intermediate to soft-state transition of Swift J1727.8–1613 to constrain the geometry of its accretion flow and jet.",
      "zh-cn": "利用 IXPE 偏振观测研究 Swift J1727.8–1613 从硬中间态到软态的转变，约束其吸积流与喷流的几何结构。",
      "zh-hk": "利用 IXPE 偏振觀測研究 Swift J1727.8–1613 從硬中間態到軟態的轉變，約束其吸積流與噴流的幾何結構。",
    },
    highlights: swift.bullets.slice(1),
    tags: {
      en: ["X-ray polarimetry", "Black-hole X-ray binaries", "IXPE"],
      "zh-cn": ["X 射线偏振", "黑洞 X 射线双星", "IXPE"],
      "zh-hk": ["X 射線偏振", "黑洞 X 射線雙星", "IXPE"],
    },
  },
].sort((left, right) => left.order - right.order);
