"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  MapPin,
  Phone,
  Mail,
  Linkedin,
  Calendar,
  Globe,
  Briefcase,
  Target,
  Users,
  Cpu,
  ShoppingCart,
  ClipboardCheck,
  Leaf,
  ChevronRight,
  Sparkles,
  TrendingUp,
  Award,
  Zap,
  Target as TargetIcon,
  Layers,
  ArrowRight,
  BriefcaseBusiness,
} from "lucide-react";

const PortfolioPage = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const experienceSections = [
    {
      title: "Industrial Manufacturing & Engineering",
      icon: <Briefcase className="w-5 h-5" />,
      items: [
        "Industrial product market assessments",
        "Manufacturing and supplier ecosystem studies",
        "Localisation and global sourcing strategies",
        "Business growth and diversification assessment",
      ],
    },
    {
      title: "Automotive & Mobility",
      icon: <Target className="w-5 h-5" />,
      items: [
        "Automotive components and systems",
        "Electric vehicles and emerging mobility",
        "Technology and competitive benchmarking",
        "OEM and supplier ecosystem assessment",
      ],
    },
    {
      title: "Construction & Mining Equipment",
      icon: <Layers className="w-5 h-5" />,
      items: [
        "Construction and mining equipment markets",
        "Customer and application assessments",
        "Equipment automation and technology adoption",
        "Market entry and business expansion",
      ],
    },
    {
      title: "Healthcare, Pharmaceuticals & MedTech",
      icon: <Target className="w-5 h-5" />,
      items: [
        "Medical devices and healthcare technologies",
        "Healthcare market and customer intelligence",
        "Pharmaceutical market assessments",
        "Commercial feasibility and market entry",
      ],
    },
    {
      title: "Automation, Robotics & Industrial Technology",
      icon: <Cpu className="w-5 h-5" />,
      items: [
        "Industrial and warehouse automation",
        "Robotics and emerging technologies",
        "Technology adoption and opportunity assessment",
        "Technology partner identification",
      ],
    },
    {
      title: "Energy, Infrastructure & Sustainability",
      icon: <Leaf className="w-5 h-5" />,
      items: [
        "Energy and infrastructure opportunity assessment",
        "Environmental technologies and circular economy",
        "Regulatory and policy intelligence",
        "Commercial feasibility and investment assessment",
      ],
    },
    {
      title: "Electronics & Technology Services",
      icon: <Zap className="w-5 h-5" />,
      items: [
        "Electronics manufacturing ecosystems",
        "Technology market intelligence",
        "Supply chain and localisation opportunities",
        "Emerging technology assessments",
      ],
    },
    {
      title: "Consumer, Retail & Agriculture",
      icon: <ShoppingCart className="w-5 h-5" />,
      items: [
        "Consumer behaviour and market research",
        "Retail business expansion",
        "Product and concept validation",
        "Agriculture and food-processing opportunities",
      ],
    },
  ];

  const stats = [
    {
      value: "15+",
      label: "Years Experience",
      icon: <Calendar className="w-4 h-4" />,
    },
    {
      value: "220+",
      label: "Projects Completed",
      icon: <TargetIcon className="w-4 h-4" />,
    },
    {
      value: "25+",
      label: "Countries Covered",
      icon: <Globe className="w-4 h-4" />,
    },
    {
      value: "8+",
      label: "Key Industries",
      icon: <Layers className="w-4 h-4" />,
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.4 },
    },
    hover: {
      scale: 1.02,
      y: -5,
      transition: { duration: 0.2 },
    },
  };

  const fadeInUp = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 },
    },
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const staggerItem = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  };

  return (
    <main className="min-h-screen  py-16">
      {/* Overview Section */}
      <motion.section
        variants={fadeInUp}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        className="py-10 sm:py-12 lg:pt-24"
      >
        <div className="container-wide">
          <div className="max-w-6xl mx-auto">
            <motion.div
              whileHover={{ y: -5 }}
              className="bg-linear-to-br from-card via-background to-card/80 rounded-xl shadow-soft border border-border/50 overflow-hidden"
            >
              <div className="grid grid-cols-1 lg:grid-cols-2">
                {/* Left Column - Content */}
                <div className="p-6 sm:p-8 lg:p-10">
                  <motion.div
                    initial={{ x: -20, opacity: 0 }}
                    whileInView={{ x: 0, opacity: 1 }}
                    viewport={{ once: true }}
                    className="flex items-center gap-3 mb-4"
                  >
                    <div className="p-2 bg-accent/10 rounded-lg">
                      <TrendingUp className="w-5 h-5 text-accent" />
                    </div>
                    <h3 className="text-xl font-serif font-semibold text-primary">
                      Strategy & Advisory Experience
                    </h3>
                  </motion.div>

                  <motion.p
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 }}
                    className="text-foreground leading-relaxed mb-6"
                  >
                    Over 18 years of professional experience across strategy
                    consulting, market intelligence and business advisory, with
                    contributions to more than 250 engagements across 25+
                    countries.
                  </motion.p>

                  <motion.p
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 }}
                    className="text-foreground leading-relaxed mb-6"
                  >
                    My experience spans diverse industries and business
                    environments, supporting organisations in addressing
                    strategic challenges, evaluating commercial opportunities,
                    entering new markets and making informed growth and
                    investment decisions.
                  </motion.p>

                  <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    className="grid grid-cols-2 sm:grid-cols-4 gap-3"
                  >
                    {[
                      "India",
                      "Europe",
                      "United States",
                      "Southeast Asia",
                      "Middle East",
                      "Africa",
                      "Latin America",
                      "South Asia",
                    ].map((region, index) => (
                      <motion.div
                        key={region}
                        variants={itemVariants}
                        whileHover={{ scale: 1.05 }}
                        className="bg-primary-light text-primary rounded-full text-sm font-medium"
                      >
                        <div className="px-3 py-2 text-center h-full flex items-center justify-center">
                          <span className="leading-tight">{region}</span>
                        </div>
                      </motion.div>
                    ))}
                  </motion.div>
                </div>

                {/* Right Column - Image */}
                <div className="relative h-64 lg:h-auto">
                  <div className="absolute inset-0 bg-linear-to-l from-primary/5 to-transparent z-10"></div>

                  <motion.img
                    initial={{ opacity: 0, scale: 1.1 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    src="https://images.unsplash.com/photo-1552664730-d307ca884978?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                    alt="Global business strategy meeting with world map in background"
                    className="w-full h-full object-cover"
                  />

                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: "100%" }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="absolute bottom-0 left-0 h-1 bg-accent z-20"
                  ></motion.div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Experience Sections */}
      <motion.section
        variants={fadeInUp}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="py-10 sm:py-12 lg:py-14"
      >
        <div className="container-wide">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-10"
            >
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-primary mb-4">
                Industry Experience
              </h2>
              <p className="text-foreground max-w-3xl mx-auto text-lg leading-relaxed">
                Experience across diverse industries, supporting market
                assessments, technology evaluation, business expansion,
                commercial feasibility and strategic growth opportunities.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="grid md:grid-cols-2 gap-6"
            >
              {experienceSections.map((section, index) => (
                <motion.div
                  key={index}
                  variants={cardVariants}
                  whileHover="hover"
                  className="group"
                >
                  <div className="bg-linear-to-br from-card via-background to-card/80 rounded-xl shadow-soft border border-border/50 p-5 h-full hover:shadow-medium transition-all duration-300">
                    <div className="flex items-start gap-3 mb-4">
                      <motion.div
                        whileHover={{ rotate: 360 }}
                        transition={{ duration: 0.6 }}
                        className="p-2 bg-accent/10 rounded-lg text-accent"
                      >
                        {section.icon}
                      </motion.div>
                      <h3 className="text-lg font-serif font-semibold text-primary group-hover:text-accent transition-colors">
                        {section.title}
                      </h3>
                    </div>
                    <ul className="space-y-2.5">
                      {section.items.map((item, itemIndex) => (
                        <motion.li
                          key={itemIndex}
                          initial={{ opacity: 0, x: -10 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: itemIndex * 0.1 }}
                          className="text-foreground text-sm leading-relaxed relative pl-4"
                        >
                          <ChevronRight className="absolute left-0 top-1 w-3 h-3 text-accent" />
                          {item}
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* CTA Section */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="py-10 sm:py-12 lg:py-14"
      >
        <div className="container-wide">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              whileHover={{ scale: 1.02 }}
              className="bg-[#2E5C8A] text-accent-foreground rounded-xl shadow-soft p-6 relative overflow-hidden"
            >
              <div className="relative z-10">
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  viewport={{ once: true }}
                  className="text-center mb-6"
                >
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/20 backdrop-blur-xs rounded-full mb-3 text-white">
                    <Zap className="w-4 h-4" />
                    <span className="text-sm font-medium">
                      CONNECT & COLLABORATE
                    </span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-serif font-bold mb-3 text-white">
                    Let's Work Together
                  </h3>
                  <p className="text-white">
                    I welcome opportunities to collaborate with businesses,
                    investors, consulting firms and institutions on strategic
                    advisory, market intelligence, commercial assessments,
                    investment facilitation and business partnerships across
                    India and international markets.
                  </p>
                </motion.div>

                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  className="flex flex-wrap justify-center gap-3"
                >
                  <motion.a
                    variants={itemVariants}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    href="/contact"
                    className="inline-flex items-center gap-2 bg-white/20 text-white hover:bg-white/30 font-medium px-5 py-2.5 rounded-lg transition-all shadow-md border border-white/20"
                  >
                    {/*<Mail className="w-4 h-4" />*/}
                    Discuss Your Requirements →
                  </motion.a>

                  <motion.a
                    variants={itemVariants}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    href="/services"
                    className="inline-flex items-center gap-2 bg-white/20 text-white hover:bg-white/30 font-medium px-5 py-2.5 rounded-lg transition-all border border-white/20"
                  >
                    {/*<BriefcaseBusiness className="w-4 h-4" aria-hidden="true" />*/}
                    Explore Advisory Services →
                  </motion.a>

                  <motion.a
                    variants={itemVariants}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    href="https://www.linkedin.com/in/sundaramoorthy-growth-advisor/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-white/20 text-white hover:bg-white/30 font-medium px-5 py-2.5 rounded-lg transition-all border border-white/20"
                  >
                    {/*<Linkedin className="w-4 h-4" />*/}
                    Connect on LinkedIn →
                  </motion.a>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.section>
    </main>
  );
};

export default PortfolioPage;
