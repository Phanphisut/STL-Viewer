// Puts the app icon and version info into STL Viewer.exe.
// Uses resedit (pure JavaScript), so the installer can be built on Windows,
// macOS or Linux without wine.
const fs = require("fs");
const path = require("path");
const ResEdit = require("resedit");

exports.default = async function afterPack(context) {
  if (context.electronPlatformName !== "win32") return;
  const info = context.packager.appInfo;
  const exePath = path.join(context.appOutDir, `${info.productFilename}.exe`);
  const exe = ResEdit.NtExecutable.from(fs.readFileSync(exePath), { ignoreCert: true });
  const res = ResEdit.NtExecutableResource.from(exe);

  // icon
  const ico = ResEdit.Data.IconFile.from(fs.readFileSync(path.join(__dirname, "..", "build", "icon.ico")));
  const groups = ResEdit.Resource.IconGroupEntry.fromEntries(res.entries);
  const id = groups.length ? groups[0].id : 1;
  const lang = groups.length ? groups[0].lang : 1033;
  ResEdit.Resource.IconGroupEntry.replaceIconsForResource(res.entries, id, lang, ico.icons.map(i => i.data));

  // version info shown in Windows file properties / Task Manager
  const versions = ResEdit.Resource.VersionInfo.fromEntries(res.entries);
  const vi = versions[0] || ResEdit.Resource.VersionInfo.createEmpty();
  const [a, b, c] = info.version.split(".").map(Number);
  vi.setFileVersion(a, b, c, 0, 1033);
  vi.setProductVersion(a, b, c, 0, 1033);
  vi.setStringValues({ lang: 1033, codepage: 1200 }, {
    FileDescription: info.productName,
    ProductName: info.productName,
    CompanyName: info.companyName || "PHAD",
    OriginalFilename: `${info.productFilename}.exe`,
    InternalName: info.productName,
    LegalCopyright: `© ${new Date().getFullYear()} PHAD`
  });
  vi.outputToResourceEntries(res.entries);

  res.outputResource(exe);
  fs.writeFileSync(exePath, Buffer.from(exe.generate()));
  console.log("  • icon + version set on", path.basename(exePath));
};
