import { FiMusic, FiHeart, FiBriefcase, FiUsers, FiCalendar } from "react-icons/fi";
import { FaTheaterMasks } from "react-icons/fa";
import { MdTravelExplore } from "react-icons/md";
import { GiRetroController, GiMartini, GiRunningShoe, GiMoon } from "react-icons/gi";

// The seeded categories (db/seeds/demo_events.yml): [name, slug, icon].
export const CATEGORIES = [
  ["Music", "music", FiMusic], ["Nightlife", "nightlife", GiMoon],
  ["Performing & Visual Arts", "performing-visual-arts", FaTheaterMasks], ["Food & Drink", "food-drink", GiMartini],
  ["Sports & Fitness", "sports-fitness", GiRunningShoe], ["Travel & Outdoor", "travel-outdoor", MdTravelExplore],
  ["Health", "health", FiHeart], ["Hobbies", "hobbies", GiRetroController],
  ["Business", "business", FiBriefcase], ["Community", "community", FiUsers],
];

const ICONS = Object.fromEntries(CATEGORIES.map(([, slug, Icon]) => [slug, Icon]));
export const categoryIcon = (slug) => ICONS[slug] || FiCalendar;
export const isKnownCategory = (slug) => slug in ICONS;
