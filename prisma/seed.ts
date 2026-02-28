import { db } from "@/lib/db";
async function main() {
  console.log("🌱 Starting customized seed...");
  await db.skill.createMany({
    data: [
      // CREATIVE
      {
        category: "CREATIVE",
        name: "Excel",
        icon: "📊",
        description: "Spreadsheet data management and formulas",
      },
      {
        category: "CREATIVE",
        name: "Graphic Design",
        icon: "🎨",
        description: "Create visual content and layouts",
      },
      {
        category: "CREATIVE",
        name: "Photography",
        icon: "📷",
        description: "Capture and edit photos",
      },

      // TECH
      {
        category: "TECH",
        name: "Programming Basics",
        icon: "💻",
        description: "Understand basic coding concepts",
      },
      {
        category: "TECH",
        name: "Web Development",
        icon: "🌐",
        description: "Build websites and web apps",
      },
      {
        category: "TECH",
        name: "Database Management",
        icon: "🗄️",
        description: "Manage and query databases",
      },

      // EDUCATION
      {
        category: "EDUCATION",
        name: "Tutoring",
        icon: "📚",
        description: "Teach academic subjects",
      },
      {
        category: "EDUCATION",
        name: "Language Teaching",
        icon: "🗣️",
        description: "Teach foreign languages",
      },

      // FOOD
      {
        category: "FOOD",
        name: "Cooking",
        icon: "🍳",
        description: "Prepare meals",
      },
      {
        category: "FOOD",
        name: "Baking",
        icon: "🍞",
        description: "Bake bread and desserts",
      },

      // HOME_GARDEN
      {
        category: "HOME_GARDEN",
        name: "Gardening",
        icon: "🌱",
        description: "Plant and maintain garden",
      },
      {
        category: "HOME_GARDEN",
        name: "Home Cleaning",
        icon: "🧹",
        description: "House cleaning and organization",
      },

      // WELLNESS
      {
        category: "WELLNESS",
        name: "Yoga",
        icon: "🧘",
        description: "Yoga practice and training",
      },
      {
        category: "WELLNESS",
        name: "Fitness Training",
        icon: "🏋️",
        description: "Physical workout and exercise guidance",
      },

      // TRANSPORT
      {
        category: "TRANSPORT",
        name: "Driving",
        icon: "🚗",
        description: "Vehicle driving skill",
      },
      {
        category: "TRANSPORT",
        name: "Bike Riding",
        icon: "🚴",
        description: "Bicycle riding",
      },

      // PET_CARE
      {
        category: "PET_CARE",
        name: "Pet Walking",
        icon: "🐕",
        description: "Walk and exercise pets",
      },
      {
        category: "PET_CARE",
        name: "Pet Grooming",
        icon: "✂️🐶",
        description: "Clean and groom pets",
      },

      // Extra skills (18+ total)
      {
        category: "TECH",
        name: "AI Basics",
        icon: "🤖",
        description: "Understand artificial intelligence fundamentals",
      },
      {
        category: "CREATIVE",
        name: "Video Editing",
        icon: "🎬",
        description: "Edit video content",
      },
    ],
  });
  console.log("Seed Completed");
}

main()
  .then(async () => {
    await db.$disconnect();
  })
  .catch(async (e) => {
    console.error("❌ Seed failed:", e);
    await db.$disconnect();
    process.exit(1);
  });
