"use client";

import { abouts } from "@/app/data/abouts";

export function AboutCards() {
    return (
      <section className="section-padding">
        <div className="container-wide">
          {/* Section Heading */}
          <div className="mb-12 text-center">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
              What I Do
            </h2>

            <h4 className="text-xl font-semibold text-foreground mt-3">
              Strategy, Intelligence & Business Advisory Services
            </h4>

            <p className="text-muted-foreground mt-4 max-w-3xl mx-auto leading-relaxed">
              I support businesses, investors and institutions in addressing
              complex business challenges, exploring growth opportunities and
              translating strategic insights into actionable business decisions.
            </p>
          </div>

          {/* Cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {abouts.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.id}
                  className="group bg-card rounded-2xl border border-border p-4 shadow-soft hover:shadow-medium hover:-translate-y-1 transition-all duration-300"
                >
                  {/* Icon */}
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-5">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>

                  {/* Title */}
                  <h3 className="text-base font-semibold text-foreground leading-snug mb-3">
                    {item.title}
                  </h3>

                  {/* Heading */}
                  <p className="text-sm text-muted-foreground  mb-5">
                    {item.heading}
                  </p>

                  {/* Description */}
                  <ul className="space-y-3">
                    {item.description.map((point, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-3 text-muted-foreground "
                      >
                        <span className="mt-2 h-1.5 w-1.5 rounded-full bg-primary shrink-0"></span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
}