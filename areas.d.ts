declare module "tmap-citycoordinate" {
  export function queryall(): {
    id: string;
    name: string;
    location: string;
    type: "province" | "city" | "district";
  }[];
}
