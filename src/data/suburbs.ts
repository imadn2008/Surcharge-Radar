export interface Suburb {
  id: string;
  name: string;
  lat: number;
  lng: number;
  baseEarnings: number; // Base earnings per trip in AUD
}

export const PERTH_SUBURBS: Suburb[] = [
  { id: "cbd", name: "Perth CBD", lat: -31.9523, lng: 115.8613, baseEarnings: 15 },
  { id: "northbridge", name: "Northbridge", lat: -31.9468, lng: 115.8576, baseEarnings: 12 },
  { id: "vicpark", name: "Victoria Park", lat: -31.9734, lng: 115.8953, baseEarnings: 14 },
  { id: "scarb", name: "Scarborough", lat: -31.8942, lng: 115.7628, baseEarnings: 18 },
  { id: "fremantle", name: "Fremantle", lat: -32.0533, lng: 115.7439, baseEarnings: 20 },
  { id: "subiaco", name: "Subiaco", lat: -31.9482, lng: 115.8258, baseEarnings: 16 },
  { id: "joondalup", name: "Joondalup", lat: -31.7451, lng: 115.7662, baseEarnings: 22 },
  { id: "midland", name: "Midland", lat: -31.8906, lng: 116.0028, baseEarnings: 19 },
  { id: "cannington", name: "Cannington", lat: -32.0167, lng: 115.9333, baseEarnings: 17 },
  { id: "cottesloe", name: "Cottesloe", lat: -31.9961, lng: 115.7606, baseEarnings: 15 },
  { id: "southperth", name: "South Perth", lat: -31.9740, lng: 115.8540, baseEarnings: 14 },
  { id: "mtlawley", name: "Mount Lawley", lat: -31.9310, lng: 115.8750, baseEarnings: 13 },
  { id: "claremont", name: "Claremont", lat: -31.9820, lng: 115.7790, baseEarnings: 16 },
  { id: "applecross", name: "Applecross", lat: -32.0080, lng: 115.8330, baseEarnings: 15 },
  { id: "morley", name: "Morley", lat: -31.8840, lng: 115.9010, baseEarnings: 16 },
  { id: "belmont", name: "Belmont", lat: -31.9380, lng: 115.9350, baseEarnings: 15 },
  { id: "osbornepark", name: "Osborne Park", lat: -31.9050, lng: 115.8160, baseEarnings: 17 },
  { id: "citybeach", name: "City Beach", lat: -31.9310, lng: 115.7580, baseEarnings: 18 },
  { id: "armadale", name: "Armadale", lat: -32.1480, lng: 116.0140, baseEarnings: 25 },
  { id: "rockingham", name: "Rockingham", lat: -32.2810, lng: 115.7270, baseEarnings: 28 },
  { id: "mandurah", name: "Mandurah", lat: -32.5290, lng: 115.7230, baseEarnings: 35 },
  { id: "airport", name: "Perth Airport", lat: -31.9403, lng: 115.9666, baseEarnings: 25 },
];
