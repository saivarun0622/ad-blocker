import fs from "fs";
import { json } from "stream/consumers";

const LIST_OF_URL = "https://pgl.yoyo.org/adservers/serverlist.php?hostformat=nohtml&showintro=0&mimetype=plaintext";

const fetch_urls = async ()=>{
   const data = await fetch(LIST_OF_URL);
   const extracted_text = await data.text();

   const domains = extracted_text.split("\n").map((domain) => domain.trim()).filter((domain) => domain && !domain.startsWith("#"))

   const rules =[
      {
         "id": 1,
         "priority": 1,
         "action":{"type":"block"},
         "condition":{
            "requestDomains":domains,
            "resourceTypes":["sub_frame","script","image","xmlhttprequest","ping"]
         }
      },

      {
         "id": 2,
         "priority": 1,
         "action":{"type":"block"},
         "condition":{
            "urlFilter": "*/ads/*",
            "domainType":"thirdParty",
            "resourceTypes":["sub_frame","script","image","xmlhttprequest","ping"]
         }
      },

      {
         "id": 3,
         "priority": 1,
         "action":{"type":"block"},
         "condition":{
            "urlFilter": "*/pagead/*",
            "domainType":"thirdParty",
            "resourceTypes":["sub_frame","script","image","xmlhttprequest","ping"]
         }
      },

      {
         "id": 4,
         "priority": 1,
         "action":{"type":"block"},
         "condition":{
            "urlFilter": "*/banner/*",
            "domainType":"thirdParty",
            "resourceTypes":["sub_frame","script","image","xmlhttprequest","ping"]
         }
      },
   ]

   fs.writeFileSync("public/rules.json",JSON.stringify(rules,null,3));
   console.log(`Generated ${domains.length} domains in public/rules.json`);;
}

fetch_urls();