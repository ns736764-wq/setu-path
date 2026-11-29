export const regions = "Andhra Pradesh|Arunachal Pradesh|Assam|Bihar|Chhattisgarh|Goa|Gujarat|Haryana|Himachal Pradesh|Jharkhand|Karnataka|Kerala|Madhya Pradesh|Maharashtra|Manipur|Meghalaya|Mizoram|Nagaland|Odisha|Punjab|Rajasthan|Sikkim|Tamil Nadu|Telangana|Tripura|Uttar Pradesh|Uttarakhand|West Bengal|Andaman and Nicobar Islands|Chandigarh|Dadra and Nagar Haveli and Daman and Diu|Delhi|Jammu and Kashmir|Ladakh|Lakshadweep|Puducherry".split("|");
const cities = {
  Karnataka: /bangalore|bengaluru|mysuru/i, Maharashtra: /pune|mumbai|nagpur|nashik/i,
  Telangana: /hyderabad/i, "Tamil Nadu": /chennai|coimbatore/i, Haryana: /gurgaon|gurugram/i,
  "Uttar Pradesh": /noida|lucknow/i, Gujarat: /ahmedabad/i, Kerala: /kochi/i,
  "West Bengal": /kolkata/i, Rajasthan: /jaipur/i, Odisha: /bhubaneswar/i,
};
export function namedRegions(text) {
  return regions.filter(name => new RegExp("\\b"+name+"\\b","i").test(text) || cities[name]?.test(text));
}
