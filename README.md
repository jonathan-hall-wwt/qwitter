# Qwitter (qwitter)

## Hello World

Welcome to Qwitter! This is a cross-platform Twitter clone that demonstrates modern web development practices using Quasar Framework, VueJS, and Firebase.

A Cross-Platrom Twitter Clone created with Quasar Framework, VueJS & Firebase

## Features

- ✅ Post qweets (tweets) with text content
- ✅ Like/unlike qweets
- ✅ Delete qweets
- ✅ Real-time updates with Firebase
- ✅ **Photo uploads** - Attach photos to your qweets
- ✅ Responsive design for mobile, tablet, and desktop
- ✅ Cross-platform support (Web, Desktop, iOS, Android)

## Setup Firebase

### Firestore Database
- Create a new Firebase project named Qwitter
- Create a Web App named Qwitter
- Copy the config from the code sample that appears and add it to src/boot/firebase.js
- Create a Cloud Firestore database - make sure you choose "Start in test mode"

### Firebase Storage (for photo uploads)
- In your Firebase Console, navigate to Storage
- Click "Get Started"
- Choose "Start in test mode" for development
- Select a Cloud Storage location

See [PHOTO_FEATURE.md](PHOTO_FEATURE.md) for detailed information about the photo upload feature.

## Install the dependencies
```bash
npm install
```

## Web Version

### Start  in development mode
```bash
quasar dev
```

### Build for production
```bash
quasar build
```

## Desktop Version (Electron)

### Start  in development mode
```bash
quasar dev -m electron
```

### Build for production
To build for different platforms, change the `electron > packager > platform` setting in `quasar.conf.js` to `win32`, `darwin`, `mas` or `linux` 
```bash
quasar build -m electron
```

## iOS Version (Cordova)

### Install Cordova globally
```bash
npm install -g cordova
```
or
```bash
sudo npm install -g cordova
```

### Install Xcode

[Install Xcode](https://developer.apple.com/download/more/)

### Start  in development mode
```bash
quasar dev -m cordova -T ios
```

### Start on other Simulator Devices
```bash
cd src-cordova
cordova run ios --list
cd ..
quasar dev -m cordova -T ios -e "iPhone-12, 14.3"
```

### Build for production
```bash
quasar build -m cordova -T ios
```

## Android Version (Cordova)

### Install Cordova globally
```bash
npm install -g cordova
```
or
```bash
sudo npm install -g cordova
```

### Follow all steps on Quasar site

[Follow all steps on Quasar site](https://quasar.dev/quasar-cli/developing-cordova-apps/preparation#Android-setup)

### Launch Android Virtual Device
Android Studio > Configure > AVD Manager > Launch an AVD

### Start  in development mode
```bash
quasar dev -m cordova -T android
```

### Build for production
```bash
quasar build -m cordova -T android
```
