
const GeoLocation = {
  async getPosition() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) reject("Геолокация не поддерживается");

      navigator.geolocation.getCurrentPosition(
        pos => resolve(pos.coords),
        err => reject(err.message)
      );
    });
  },

  async getRegion(lat, lon) {
    
    const API_KEY = "ВАШ_API_KEY";
    const url = `https://api.geoapify.com/v1/geocode/reverse?lat=${lat}&lon=${lon}&apiKey=${API_KEY}`;

    try {
      const res = await fetch(url);
      const data = await res.json();
      if (!data.features.length) return null;

      const props = data.features[0].properties;
      return {
        country: props.country_code?.toUpperCase() || null,
        city: props.city || props.state || "Ваш регион"
      };
    } catch (e) {
      return null;
    }
  }
};
