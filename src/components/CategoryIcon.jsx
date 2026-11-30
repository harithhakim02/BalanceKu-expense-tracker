import {
  Briefcase, Store, ChartNoAxesCombined, Laptop, Gift, CirclePlus,
  Utensils, Car, ShoppingBag, Clapperboard, Receipt, HeartPulse,
  BookOpen, House, Ellipsis, Tag, Coffee, Plane, PawPrint, Dumbbell,
  Smartphone, Shirt, Bus, Fuel, Wallet, GraduationCap, Wrench, Music,
  Baby, PiggyBank, Lightbulb, CircleHelp
} from 'lucide-react';

export const categoryIconOptions = [
  ['Utensils', 'Food'], ['Car', 'Car'], ['Bus', 'Public transport'],
  ['ShoppingBag', 'Shopping'], ['Shirt', 'Clothing'], ['House', 'Housing'],
  ['Receipt', 'Bills'], ['HeartPulse', 'Health'], ['BookOpen', 'Education'],
  ['GraduationCap', 'Study'], ['Clapperboard', 'Entertainment'], ['Music', 'Music'],
  ['Plane', 'Travel'], ['Coffee', 'Coffee'], ['Fuel', 'Fuel'],
  ['Smartphone', 'Technology'], ['PawPrint', 'Pets'], ['Dumbbell', 'Fitness'],
  ['Baby', 'Family'], ['Briefcase', 'Salary / Work'], ['Store', 'Business'],
  ['ChartNoAxesCombined', 'Investment'], ['Laptop', 'Freelance'], ['Gift', 'Gift'],
  ['PiggyBank', 'Savings'], ['Wallet', 'Wallet'], ['Wrench', 'Services'],
  ['Lightbulb', 'Utilities'], ['Tag', 'Other']
];

const icons = {
  Briefcase, Store, ChartNoAxesCombined, Laptop, Gift, CirclePlus,
  Utensils, Car, ShoppingBag, Clapperboard, Receipt, HeartPulse,
  BookOpen, House, Ellipsis, Tag, Coffee, Plane, PawPrint, Dumbbell,
  Smartphone, Shirt, Bus, Fuel, Wallet, GraduationCap, Wrench, Music,
  Baby, PiggyBank, Lightbulb
};

export default function CategoryIcon({ name = 'Tag', size = 18, strokeWidth = 1.8, className = '' }) {
  const Icon = icons[name] || CircleHelp;
  return <Icon size={size} strokeWidth={strokeWidth} className={className} aria-hidden="true" />;
}
