import path from "node:path";
import fs from "node:fs";
import dotenv from "dotenv";


dotenv.config({
  path: path.resolve(process.cwd(), ".env.local"),
});



async function fetchRedxAreas() {


const response =
await fetch(
`${process.env.REDX_BASE_URL}/areas`,
{
headers:{
"API-ACCESS-TOKEN":
`Bearer ${process.env.REDX_TOKEN}`,

Accept:
"application/json"
}
}
);



const json =
await response.json();



const areas =
json.areas;



const divisions =
[
...new Set(
areas.map(
(item:any)=>item.division_name
)
)
];



const districts =
[
...new Set(
areas.map(
(item:any)=>item.district_name
)
)
];



const finalData = {

areas,

divisions,

districts,

createdAt:
new Date().toISOString()

};



fs.writeFileSync(
"redx-data.json",
JSON.stringify(
finalData,
null,
2
)
);



console.log(
"Saved redx-data.json ✅"
);


console.log(
"Areas:",
areas.length
);

console.log(
"Divisions:",
divisions.length
);

console.log(
"Districts:",
districts.length
);


}



fetchRedxAreas();