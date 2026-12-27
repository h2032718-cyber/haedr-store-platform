const fs = require("fs");
const p = "app/store/[slug]/admin/page.tsx";
let s = fs.readFileSync(p, "utf8");

const oldBlock = `const isOwner = storeData.owner_user_id
          ? storeData.owner_user_id === user.id
          : storeData.owner_email?.toLowerCase() === user.email.toLowerCase();
        if (!isOwner) {`;

const newBlock = `const emailMatches = !!storeData.owner_email && storeData.owner_email.toLowerCase() === user.email.toLowerCase();
        const idMatches = !!storeData.owner_user_id && storeData.owner_user_id === user.id;
        const isOwner = idMatches || emailMatches;
        let isSuperAdmin = false;
        if (!isOwner) {
          try {
            const { data: roleData } = await supabase
              .from("user_roles")
              .select("role")
              .eq("user_id", user.id)
              .maybeSingle();
            isSuperAdmin = roleData?.role === "super_admin";
          } catch {}
        }
        if (!isOwner && !isSuperAdmin) {`;

if (!s.includes(oldBlock)) {
  console.error("OLD OWNER BLOCK NOT FOUND");
  process.exit(1);
}

s = s.replace(oldBlock, newBlock);
fs.writeFileSync(p, s);
console.log("OK admin owner + super_admin check");
