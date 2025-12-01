export const dictionary = {
  en: {
    nav: {
      home: "Home",
      menu: "Menu",
      categories: "Categories",
      contact: "Contact",
      cart: "Cart",
    },
    hero: {
      tagline: "Freshly Brewed in Karachi",
      orderNow: "Order Now",
      viewMenu: "View Menu",
    },
    categories: {
      matcha: "Matcha",
      frappe: "Frappe",
      classic: "Classic Coffee",
      breakfast: "Breakfast",
    },
    products: {
      addToCart: "Add to Cart",
      price: "Price",
      description: "Description",
    },
    cart: {
      title: "Your Cart",
      empty: "Your cart is empty",
      subtotal: "Subtotal",
      total: "Total",
      remove: "Remove",
      checkout: "Checkout",
      close: "Close",
    },
    checkout: {
      title: "Checkout",
      name: "Full Name",
      phone: "Phone Number",
      address: "Address",
      notes: "Order Notes",
      paymentMethod: "Payment Method",
      cashOnDelivery: "Cash on Delivery",
      confirmOrder: "Confirm Order",
      nameRequired: "Name is required",
      phoneRequired: "Phone number is required",
      addressRequired: "Address is required",
      orderPlaced: "Order placed successfully!",
    },
    footer: {
      address: "123 Coffee Street, Karachi, Pakistan",
      phone: "+92 300 1234567",
      hours: "Mon - Sun: 8:00 AM - 10:00 PM",
      followUs: "Follow Us",
    },
  },
  ur: {
    nav: {
      home: "ہوم",
      menu: "مینو",
      categories: "اقسام",
      contact: "رابطہ",
      cart: "ٹوکری",
    },
    hero: {
      tagline: "کراچی میں تازہ دم",
      orderNow: "ابھی آرڈر کریں",
      viewMenu: "مینو دیکھیں",
    },
    categories: {
      matcha: "مچا",
      frappe: "فراپے",
      classic: "کلاسک کافی",
      breakfast: "ناشتہ",
    },
    products: {
      addToCart: "ٹوکری میں شامل کریں",
      price: "قیمت",
      description: "تفصیل",
    },
    cart: {
      title: "آپ کی ٹوکری",
      empty: "آپ کی ٹوکری خالی ہے",
      subtotal: "ذیلی کل",
      total: "کل",
      remove: "ہٹائیں",
      checkout: "خریداری",
      close: "بند کریں",
    },
    checkout: {
      title: "خریداری",
      name: "پورا نام",
      phone: "فون نمبر",
      address: "پتہ",
      notes: "آرڈر نوٹس",
      paymentMethod: "ادائیگی کا طریقہ",
      cashOnDelivery: "ادائیگی وصولی پر",
      confirmOrder: "آرڈر کی تصدیق کریں",
      nameRequired: "نام ضروری ہے",
      phoneRequired: "فون نمبر ضروری ہے",
      addressRequired: "پتہ ضروری ہے",
      orderPlaced: "آرڈر کامیابی سے لگایا گیا!",
    },
    footer: {
      address: "123 کافی سٹریٹ، کراچی، پاکستان",
      phone: "+92 300 1234567",
      hours: "سوموار - اتوار: صبح 8:00 - شام 10:00",
      followUs: "ہمیں فالو کریں",
    },
  },
};

export type Language = "en" | "ur";
export type Dictionary = typeof dictionary.en;

