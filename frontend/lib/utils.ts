export const scrollToSection = (sectionId: string): void => {
  const element = document.getElementById(sectionId);
  if (element) {
    element.scrollIntoView({ behavior: "smooth", block: "start" });
  }
};

export const formatPrice = (price: number): string => {
  return `Rs. ${price.toLocaleString()}`;
};

