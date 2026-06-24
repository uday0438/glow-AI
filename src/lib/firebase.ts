// Firebase Authentication & Firestore Abstraction Layer for cloud persistence.
export interface FirebaseUser {
  uid: string;
  email: string;
  displayName: string;
}

export const simulatedAuth = {
  getCurrentUser: (): FirebaseUser | null => {
    const saved = localStorage.getItem("glow_firebase_user");
    if (!saved) return null;
    try {
      return JSON.parse(saved);
    } catch {
      return null;
    }
  },
  
  signIn: async (email: string, password: string): Promise<FirebaseUser> => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to sign in");
    }
    const user = await res.json();
    localStorage.setItem("glow_firebase_user", JSON.stringify(user));
    console.log(`[Firebase Auth] User signed in: ${user.displayName} (${user.email})`);
    return user;
  },

  signUp: async (name: string, email: string, password: string): Promise<FirebaseUser> => {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to register account");
    }
    const user = await res.json();
    localStorage.setItem("glow_firebase_user", JSON.stringify(user));
    console.log(`[Firebase Auth] User registered & signed in: ${user.displayName} (${user.email})`);
    return user;
  },
  
  signOut: () => {
    localStorage.removeItem("glow_firebase_user");
    console.log("[Firebase Auth] User signed out.");
  }
};

const getAuthHeaders = () => {
  const user = simulatedAuth.getCurrentUser();
  const token = user ? (user as any).token : null;
  return token ? { "Authorization": `Bearer ${token}` } : {};
};

export const simulatedFirestore = {
  // Sync wishlist array to cloud user space
  syncWishlist: async (userId: string, wishlist: string[]): Promise<void> => {
    try {
      const res = await fetch(`/api/users/${userId}/wishlist`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          ...getAuthHeaders()
        },
        body: JSON.stringify({ wishlist })
      });
      if (!res.ok) throw new Error("Failed to sync wishlist to cloud");
      localStorage.setItem(`glow_firestore_${userId}_wishlist`, JSON.stringify(wishlist));
      console.log(`[Firestore Sync] Wishlist synchronized to backend for user ${userId}.`);
    } catch (err) {
      console.error("[Firestore Sync Error] Wishlist sync failed:", err);
      localStorage.setItem(`glow_firestore_${userId}_wishlist`, JSON.stringify(wishlist));
    }
  },

  // Fetch wishlist array from cloud user space
  getWishlist: async (userId: string): Promise<string[]> => {
    try {
      const res = await fetch(`/api/users/${userId}/wishlist`, {
        headers: getAuthHeaders()
      });
      if (!res.ok) throw new Error("Failed to fetch wishlist from cloud");
      const wishlist = await res.json();
      localStorage.setItem(`glow_firestore_${userId}_wishlist`, JSON.stringify(wishlist));
      return wishlist;
    } catch (err) {
      console.error("[Firestore Fetch Error] Wishlist retrieval failed, using local cache:", err);
      const saved = localStorage.getItem(`glow_firestore_${userId}_wishlist`);
      return saved ? JSON.parse(saved) : [];
    }
  },

  // Sync bookings array to cloud user space
  syncBookings: async (userId: string, bookings: any[]): Promise<void> => {
    try {
      const res = await fetch(`/api/users/${userId}/bookings`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          ...getAuthHeaders()
        },
        body: JSON.stringify({ bookings })
      });
      if (!res.ok) throw new Error("Failed to sync bookings to cloud");
      localStorage.setItem(`glow_firestore_${userId}_bookings`, JSON.stringify(bookings));
      console.log(`[Firestore Sync] Bookings synchronized to backend for user ${userId}.`);
    } catch (err) {
      console.error("[Firestore Sync Error] Bookings sync failed:", err);
      localStorage.setItem(`glow_firestore_${userId}_bookings`, JSON.stringify(bookings));
    }
  },

  // Fetch bookings array from cloud user space
  getBookings: async (userId: string): Promise<any[]> => {
    try {
      const res = await fetch(`/api/users/${userId}/bookings`, {
        headers: getAuthHeaders()
      });
      if (!res.ok) throw new Error("Failed to fetch bookings from cloud");
      const bookings = await res.json();
      localStorage.setItem(`glow_firestore_${userId}_bookings`, JSON.stringify(bookings));
      return bookings;
    } catch (err) {
      console.error("[Firestore Fetch Error] Bookings retrieval failed, using local cache:", err);
      const saved = localStorage.getItem(`glow_firestore_${userId}_bookings`);
      return saved ? JSON.parse(saved) : [];
    }
  }
};
