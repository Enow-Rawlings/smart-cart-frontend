import { Shirt, Laptop, Sofa, Sparkles, Dumbbell, UtensilsCrossed, ShoppingBag } from 'lucide-react';

export const CATEGORY_ICONS = {
  fashion: Shirt,
  electronics: Laptop,
  'home & living': Sofa,
  beauty: Sparkles,
  sports: Dumbbell,
  kitchen: UtensilsCrossed,
};

export const DefaultIcon = ShoppingBag;

export const getCategoryIcon = (name) => CATEGORY_ICONS[name?.toLowerCase()] || DefaultIcon;