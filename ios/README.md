# MedTrack iOS

The iOS app bundles the repository's existing static website using WKWebView, with no website deployment required. It uses the system safe areas and a persistent WebKit data store. HTTPS reference links open externally. Existing web features and fictional-record consent remain intact.

## Build
On macOS with Xcode and XcodeGen installed:
```sh
python3 ios/prepare.py
cd ios
xcodegen generate
xcodebuild -project MedTrack.xcodeproj -scheme MedTrack -configuration Release -sdk iphoneos -derivedDataPath build CODE_SIGNING_ALLOWED=NO build
mkdir -p build/Payload
cp -R build/Build/Products/Release-iphoneos/MedTrack.app build/Payload/
(cd build && ditto -c -k --keepParent Payload MedTrack.ipa)
```

The GitHub Actions workflow builds and uploads an **unsigned** IPA for signing/sideloading. It is not an App Store distribution package. iOS 16+ is targeted. A real-device smoke test is still required, including persistence, navigation and AI.

The optional AI summary needs a configured model and an HTTPS provider that accepts requests from the local WebKit origin (CORS). Do not hardcode credentials or enter real medical data. The existing local summary is available without AI. This is an educational demo, not a clinical tool.
