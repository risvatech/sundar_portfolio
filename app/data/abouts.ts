import {
  TrendingUp,
  BarChart3,
  Globe,
  BriefcaseBusiness,
  IndianRupee,
  Handshake,
  Factory,
  Truck,
  LucideIcon,
} from "lucide-react";

export interface about {
  id: string;
  icon: LucideIcon;
  title: string;
  heading: string;
  description: string[];
}

export const abouts: about[] = [
  {
    id: "business-strategy",
    icon: TrendingUp,
    title: "Business Strategy & Growth Advisory",
    heading:
      "Helping organisations define strategic priorities, identify growth opportunities and develop actionable business roadmaps.",
    description: [
      "Corporate and business strategy",
      "Growth and diversification strategy",
      "Business planning and model validation",
      "Product and portfolio strategy",
      "Business transformation and scale-up advisory",
    ],
  },

  {
    id: "market-intelligence",
    icon: BarChart3,
    title: "Market Intelligence & Research",
    heading:
      "Delivering evidence-based insights into markets, customers, competitors and emerging business opportunities.",
    description: [
      "Market sizing and opportunity assessment",
      "Customer and stakeholder research",
      "Competitive intelligence and benchmarking",
      "Industry and technology intelligence",
      "Demand forecasting and trend analysis",
    ],
  },

  {
    id: "market-entry",
    icon: Globe,
    title: "Market Entry & Expansion Strategy",
    heading:
      "Supporting domestic and international businesses in entering new markets and expanding their commercial presence.",
    description: [
      "India market entry strategy",
      "International market expansion",
      "Go-to-market and commercialisation strategy",
      "Pricing, positioning and channel strategy",
      "Localisation and market readiness",
    ],
  },

  {
    id: "commercial-due-diligence",
    icon: BriefcaseBusiness,
    title: "Commercial Due Diligence & Feasibility",
    heading:
      "Evaluating commercial potential, business viability and strategic risks to support informed decision-making.",
    description: [
      "Commercial due diligence",
      "Techno-commercial feasibility studies",
      "Business case development",
      "Investment opportunity assessment",
      "Risk and scenario analysis",
    ],
  },

  {
    id: "investment-funding",
    icon: IndianRupee,
    title: "Investment & Funding Facilitation",
    heading:
      "Supporting businesses in becoming investment-ready and connecting with relevant financing and investment ecosystem partners.",
    description: [
      "Investment readiness assessment",
      "Debt and equity funding facilitation",
      "Investor identification and introductions",
      "Business plans and investor presentations",
      "Strategic investor and financing partner identification",
    ],
  },

  {
    id: "strategic-partnerships",
    icon: Handshake,
    title: "Strategic Partnerships & Business Development",
    heading:
      "Identifying and developing strategic business relationships that enable market access, commercial growth and expansion.",
    description: [
      "Strategic alliances and joint ventures",
      "Technology and business partnerships",
      "Distributor and channel partner identification",
      "Cross-border business collaboration",
      "B2B business opportunity assessment",
    ],
  },

  {
    id: "industrial-development",
    icon: Factory,
    title: "Industrial Development & Policy Advisory",
    heading:
      "Supporting businesses and institutions in assessing industrial opportunities, emerging ecosystems and investment potential.",
    description: [
      "Industrial sector opportunity assessment",
      "Manufacturing ecosystem and cluster development",
      "Global Capability Centre (GCC) opportunity assessment",
      "Investment promotion and facilitation",
      "Policy and regulatory intelligence",
    ],
  },

  {
    id: "supply-chain",
    icon: Truck,
    title: "Supply Chain & Strategic Sourcing",
    heading:
      "Supporting organisations in evaluating supplier ecosystems, sourcing opportunities and localisation strategies.",
    description: [
      "Supplier identification and qualification",
      "Supplier capability assessment and benchmarking",
      "Global sourcing and localisation strategy",
      "Procurement market intelligence",
      "Contract manufacturing partner assessment",
    ],
  },
];

export const getAboutById = (id: string) => {
  return abouts.find((a) => a.id === id);
};
