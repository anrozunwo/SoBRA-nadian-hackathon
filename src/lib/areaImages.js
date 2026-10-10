const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

/* One illustration per research area, shown in the configuration gallery.
   Fixed URLs, so they survive the build as literals. */
const BASE = "https://media.db.com/images/public/6ac6b644649b511b7dbb4b72";

export const AREA_IMAGES = {
  cathode_materials: `${BASE}/57f68b05c_generated_image.png`,
  anode_materials: `${BASE}/f29bd40b8_generated_image.png`,
  electrolytes_sei: `${BASE}/8a5fbf524_generated_image.png`,
  electrochemical_performance: `${BASE}/fcc022b93_generated_image.png`,
  low_temperature: `${BASE}/ba546fbbd_generated_image.png`,
  fast_charging: `${BASE}/0a9966f93_generated_image.png`,
  degradation: `${BASE}/966b57989_generated_image.png`,
  discovery_gaps: `${BASE}/a166698a4_generated_image.png`,
};

export function areaImage(id) {
  return AREA_IMAGES[id] || AREA_IMAGES.anode_materials;
}