import { PrismaClient } from "../app/generated/prisma";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const badges = [
    {
      slug: "administrator",
      name: "Administrator",
      description: "This person works at Plextoria and performs development, moderation, design, or systems administration.",
      icon: "🛡️",
      color: "#e24b4a",
      awardType: "MANUAL" as const,
      metric: null,
      threshold: null,
    },
    {
      slug: "moderator",
      name: "Moderator",
      description: "This person monitors in-game behavior to ensure players comply with Plextoria guidelines.",
      icon: "⚖️",
      color: "#378add",
      awardType: "MANUAL" as const,
      metric: null,
      threshold: null,
    },
    {
      slug: "monitor",
      name: "Monitor",
      description: "A volunteer dedicated player who helps Plextorians and reports bad behavior to moderators.",
      icon: "👁️",
      color: "#1d9e75",
      awardType: "MANUAL" as const,
      metric: null,
      threshold: null,
    },
    {
      slug: "designer",
      name: "Designer",
      description: "This person designs items to be added to the Plextoria shop.",
      icon: "🎨",
      color: "#7f77dd",
      awardType: "MANUAL" as const,
      metric: null,
      threshold: null,
    },
    {
      slug: "premium",
      name: "Premium",
      description: "This person is subscribed to Builders Club.",
      icon: "⭐",
      color: "#f97316",
      awardType: "AUTOMATIC" as const,
      metric: "membership",
      threshold: null,
    },
    {
      slug: "early-bird",
      name: "Early Bird",
      description: "This person signed up to Plextoria before 2027.",
      icon: "🐦",
      color: "#d4a017",
      awardType: "AUTOMATIC" as const,
      metric: "signup_year",
      threshold: 2027,
    },
    {
      slug: "ambassador",
      name: "Ambassador",
      description: "This person invited 2 users to Plextoria.",
      icon: "🤝",
      color: "#1d9e75",
      awardType: "AUTOMATIC" as const,
      metric: "referrals",
      threshold: 2,
    },
    {
      slug: "builder",
      name: "Builder",
      description: "This person created at least 1 published game.",
      icon: "🏗️",
      color: "#ba7517",
      awardType: "AUTOMATIC" as const,
      metric: "published_games",
      threshold: 1,
    },
    {
      slug: "warrior",
      name: "Warrior",
      description: "This person has killed at least 25 players in-game.",
      icon: "⚔️",
      color: "#e24b4a",
      awardType: "AUTOMATIC" as const,
      metric: "kills",
      threshold: 25,
    },
    {
      slug: "knight",
      name: "Knight",
      description: "This person has killed at least 100 players in-game.",
      icon: "🗡️",
      color: "#378add",
      awardType: "AUTOMATIC" as const,
      metric: "kills",
      threshold: 100,
    },
    {
      slug: "assassin",
      name: "Assassin",
      description: "This person has killed at least 200 players in-game.",
      icon: "🥷",
      color: "#534ab7",
      awardType: "AUTOMATIC" as const,
      metric: "kills",
      threshold: 200,
    },
  ];

  for (const badge of badges) {
    await prisma.badge.upsert({
      where: { slug: badge.slug },
      update: badge,
      create: badge,
    });
    console.log(`✓ ${badge.name}`);
  }

  console.log("\nAll badges seeded.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
