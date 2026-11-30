import React from 'react'
import { SEO } from '../components/ui/SEO'
import { SectionHeader } from '../components/ui/SectionHeader'
import { motion } from 'framer-motion'
import { Users, Building2, Award, Globe, ShieldCheck, Clock } from 'lucide-react'

export const About: React.FC = () => {
  const stats = [
    { value: 'One', label: 'connected operating system' },
    { value: 'Every', label: 'team in the workflow' },
    { value: 'Real', label: 'restaurant operations' },
    { value: 'Built', label: 'for outlet growth' },
  ]

  const values = [
    {
      title: 'Restaurant-First',
      desc: 'Built around real restaurant workflows and the teams who run them.',
      icon: Users,
    },
    {
      title: 'Reliability',
      desc: 'Designed to make everyday service clearer, calmer, and easier to manage.',
      icon: ShieldCheck,
    },
    {
      title: 'Global Scale',
      desc: 'Designed to support operators as they move from one outlet to a connected group.',
      icon: Globe,
    },
    {
      title: 'Continuous Innovation',
      desc: 'Focused on the operational details that make restaurant service work better.',
      icon: Clock,
    },
  ]

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <SEO
        title="About DineOS — The Operating System for Modern Restaurants"
        description="Learn about DineOS, our mission, team, and values. The Operating System for Modern Restaurants."
        path="/about"
      />

      <section className="section-padding">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <SectionHeader
                title="About DineOS"
                subtitle="We're building the operating system that modern restaurants need to thrive."
                tagline="Our Story"
                align="left"
              />
            </div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card rounded-3xl p-8 md:p-10 border border-[#E2E8F0]"
            >
              <h2 className="text-2xl font-bold text-[#0F172A] mb-4">The Operating System for Modern Restaurants</h2>
              <p className="text-[#64748B] leading-relaxed mb-4">
                DineOS was born from a simple observation: restaurants are using outdated systems, paper tickets, and disjointed tools to manage their operations. We set out to change that.
              </p>
              <p className="text-[#64748B] leading-relaxed">
                DineOS is not just a QR menu. It's a complete Restaurant Operations Platform that handles prepaid ordering, postpaid billing, kitchen management, waiter operations, zone management, dynamic pricing, and analytics — all in one unified platform.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white section-padding">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <div className="text-4xl md:text-5xl font-bold text-[#0F172A] mb-2">{stat.value}</div>
                <p className="text-sm text-[#64748B]">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="section-padding">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-[#0F172A] mb-4">Our Values</h2>
            <p className="text-[#64748B]">What guides everything we build.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((val, i) => (
              <motion.div
                key={val.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ y: -4 }}
                className="glass-card p-8 rounded-2xl border border-[#E2E8F0] text-center"
              >
                <div className="w-12 h-12 rounded-xl bg-brand-500/20 border border-brand-500/30 flex items-center justify-center mx-auto mb-4 text-brand-600 text-xl">
                  <val.icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-[#0F172A] mb-3">{val.title}</h3>
                <p className="text-sm text-[#64748B] leading-relaxed">{val.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

export default About