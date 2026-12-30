import fs from "fs";

const LIST_OF_URL = ["https://pgl.yoyo.org/adservers/serverlist.php?hostformat=nohtml&showintro=0&mimetype=plaintext",
                     "https://raw.githubusercontent.com/StevenBlack/hosts/master/hosts",
                     "https://easylist.to/easylist/easyprivacy.txt"
];

const fetch_domains = async () => {
   let domainSet = [];
   let domains;
   for (let urls of LIST_OF_URL){
      const data = await fetch(urls);
      const extracted_text = await data.text();
      if(extracted_text.includes("||")){
         domains = extracted_text.split("\n").map((domain) => domain.trim()).filter((domain) => domain && domain.startsWith("||") && domain.endsWith("^"));

         domains = domains.map((domain) => domain.replace("||","")).map((domain) => domain.replace("^",""))
      }
      else if(extracted_text.includes("0.0.0.0")){
         domains = extracted_text.split("\n").map((domain) => domain.trim()).filter((domain) => domain && !domain.startsWith("#") && domain.startsWith("0.0.0.0"));
         
         domains = domains.map((domain) => domain.replace("0.0.0.0 ",""))
      }
      
      else{
         domains = extracted_text.split("\n").map((domain) => domain.trim()).filter((domain) => domain && !domain.startsWith("#"));
      }

      domainSet = domainSet.concat(domains);
   }
   
   // console.log(domainSet);

   const rules = [
      {
         "id": 1,
         "priority": 1,
         "action": { "type": "block" },
         "condition": {
            "requestDomains": domainSet,
            "resourceTypes": ["sub_frame", "script", "image", "xmlhttprequest", "ping"]
         }
      },

      {
         "id": 2,
         "priority": 1,
         "action": { "type": "block" },
         "condition": {
            "urlFilter": "*/ads.js",
            "resourceTypes": ["script"]
         }
      },

      {
         "id": 3,
         "priority": 1,
         "action": { "type": "block" },
         "condition": {
            "urlFilter": "*/pagead.js",
            "resourceTypes": ["script"]
         }
      },

      {
         "id": 4,
         "priority": 1,
         "action": { "type": "block" },
         "condition": {
            "urlFilter": "*pagead*",
            "resourceTypes": ["sub_frame", "script", "image", "xmlhttprequest", "ping"]
         }
      },

      {
         "id": 5,
         "priority": 1,
         "action": { "type": "block" },
         "condition": {
            "urlFilter": "*/ads/*",
            "domainType": "thirdParty",
            "resourceTypes": ["sub_frame", "script", "image", "xmlhttprequest", "ping"]
         }
      },

      {
         "id": 6,
         "priority": 1,
         "action": { "type": "block" },
         "condition": {
            "urlFilter": "*/banner*",
            "domainType": "thirdParty",
            "resourceTypes": ["sub_frame", "script", "image", "xmlhttprequest", "ping"]
         }
      }
   ]

   fs.writeFileSync("public/rules.json", JSON.stringify(rules, null, 3));
   console.log(`Generated ${domainSet.length} domains in public/rules.json`);;
}

fetch_domains();