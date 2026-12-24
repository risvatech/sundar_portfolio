"use client";

import { Briefcase, ExternalLink } from "lucide-react";
import {
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";

const organisations = [
  {
    name: "Independent Advisory Practice",
    experience:
      "Strategy, growth advisory, investment facilitation and strategic partnerships.",
  },
  {
    name: "Kepler",
    experience:
      "International consulting, strategic advisory and market intelligence practice leadership. Continuing association in an advisory capacity.",
  },
  {
    name: "MITCON",
    experience:
      "Business advisory leadership, commercial feasibility, business transformation and growth strategy.",
  },
  {
    name: "BDB India",
    experience:
      "Market research, industrial consulting, healthcare advisory and consulting practice development.",
  },
];


export function TimelineSection() {
  return (
    <section className="section-padding">
      <div className="container-wide">
        {/* Professional Background */}
        <div className="grid lg:grid-cols-1 gap-12 lg:gap-16 items-center">
          {/* Left Column */}
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground mb-4">
              Professional Background
            </h2>

            <p className="text-muted-foreground text-lg leading-relaxed mb-8">
              18+ years of consulting, strategic advisory and business
              leadership across Indian and international markets.
            </p>

            {/* Experience Summary */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-5 mb-8 text-md font-semibold text-foreground">
              <span>18+ Years</span>
              <span className="text-primary">•</span>
              <span>250+ Engagements</span>
              <span className="text-primary">•</span>
              <span>25+ Countries</span>
            </div>

            {/* Organisation Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {organisations.map((item) => (
                <div
                  key={item.name}
                  className="group border border-border rounded-xl p-5 shadow-xs hover:shadow-md hover:border-primary/40 transition-all duration-300"
                >
                  <CardHeader className="p-0">
                    {/*<div className="w-14 h-14 rounded-2xl bg-primary-light flex items-center justify-center mb-4 group-hover:bg-primary transition-colors duration-300">*/}
                    {/*  <Briefcase className="w-7 h-7 text-primary group-hover:text-primary-foreground transition-colors duration-300" />*/}
                    {/*</div>*/}

                    <CardTitle className="text-xl mb-2">{item.name}</CardTitle>

                    <CardDescription className="text-base leading-relaxed">
                      {item.experience}
                    </CardDescription>
                  </CardHeader>
                </div>
              ))}
            </div>

            {/* LinkedIn */}
            <a
              href="https://www.linkedin.com/in/sundaramoorthy-growth-advisor/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 mt-7 text-primary font-medium hover:underline"
            >
              View Full Profile on LinkedIn
              <ExternalLink size={15} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
