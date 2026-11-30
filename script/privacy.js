'use strict';

const privacyTranslations = {
  en: {
    pageTitle: 'Privacy - dodle', description: 'Dodle Search privacy policy', navLabel: 'Primary navigation', home: 'Home', languageLabel: 'Choose language', heading: 'Privacy', updated: 'Last updated:',
    intro: 'Dodle is a static search homepage. You do not need an account to use it. This page explains what happens when you visit Dodle and use its search features.',
    searchHeading: 'Searches', searchBefore: 'When you submit a search, Dodle sends the full query you entered, including operators such as site: or filetype:, to Google Search. Google may also receive information such as your IP address, browser details, and cookies according to your browser settings. Google handles that information under its own ', googlePrivacy: 'privacy policy',
    searchChoice: 'Google is the default search engine. If you choose DuckDuckGo, Brave Search, or Bing in the search settings, your query is sent to that service instead, and it handles your information under its own privacy policy.', storageSettings: 'Your search engine, new-tab, and Noe choices are also stored locally. If you turn on recent searches in the search settings, Dodle keeps up to eight of your latest queries on this device so the browser can suggest them; this is off by default and can be cleared at any time.', storageHeading: 'Browser storage and interaction', storage1: "Dodle stores your theme preference, language preference, and Noe model in your browser's local storage. The page also processes pointer, keyboard, scroll, touch, and focus activity in your browser to run the Noe experience. These interaction signals are not sent to a Dodle server by the site code.", storage2: "This information is stored on your device, not in a Dodle account. You can remove it by clearing this site's data in your browser. Clearing it also resets saved preferences.",
    storageNoe: 'You can turn Noe off on the homepage. Dodle saves that choice locally and stops processing activity for Noe; turning it off does not delete an existing model.',
    thirdHeading: 'Third-party services', third2: 'Dodle does not read, set, or use Google cookies. It does not currently use its own analytics tools or set its own cookies. Google Search and the hosting provider may process data under their own practices.',
    hostingHeading: 'Hosting logs', hosting: "The provider that hosts this website receives requests needed to deliver the pages. The provider may record information such as IP addresses, request times, requested pages, and browser details in server logs. The hosting provider and its retention period depend on the site's hosting configuration; consult that provider's privacy information for details.",
    changesHeading: 'Changes and questions', changesBefore: 'This policy may be updated if the site or its services change. For questions about this policy, contact the operator through the ', repository: 'Dodle Web project repository', changesAfter: '. Please do not post sensitive personal information in public issues.', footerPrivacy: 'Privacy'
  },
  ja: {
    pageTitle: 'プライバシー - dodle', description: 'Dodle Search のプライバシーポリシー', navLabel: 'メインナビゲーション', home: 'ホーム', languageLabel: '言語を選択', heading: 'プライバシー', updated: '最終更新日:',
    intro: 'Dodle は静的な検索ホームページです。利用にアカウントは必要ありません。このページでは、Dodle の訪問時および検索機能の利用時に取り扱われる情報を説明します。',
    searchHeading: '検索', searchBefore: '検索を送信すると、Dodle は site: や filetype: などの演算子を含む入力内容全体を Google 検索に送信します。また、ブラウザーの設定に応じて、IP アドレス、ブラウザー情報、Cookie などが Google に送信される場合があります。Google はこれらの情報を独自の', googlePrivacy: 'プライバシーポリシー',
    searchChoice: 'デフォルトの検索エンジンは Google です。検索設定で DuckDuckGo、Brave Search、Bing を選択した場合は、検索語がそのサービスに送信され、各サービスが独自のプライバシーポリシーに基づいて情報を取り扱います。', storageSettings: '検索エンジンや新しいタブで開くかどうかの設定、Noe の設定も端末内に保存されます。検索設定で最近の検索をオンにすると、ブラウザーが候補として表示できるように、最新の検索語を最大 8 件まで端末に保存します。この機能は初期設定ではオフで、いつでも消去できます。', storageHeading: 'ブラウザー内の保存と操作', storage1: 'Dodle はテーマ、言語の設定、および Noe モデルをブラウザーのローカルストレージに保存します。また、Noe の機能を動作させるため、ポインター、キーボード、スクロール、タッチ、フォーカスの操作をブラウザー内で処理します。サイトのコードは、これらの操作情報を Dodle のサーバーに送信しません。', storage2: 'これらの情報は Dodle のアカウントではなく、お使いの端末に保存されます。ブラウザーでこのサイトのデータを消去すると削除できます。保存した設定もリセットされます。',
    storageNoe: 'ホームページで Noe をオフにできます。この設定は端末に保存され、Noe の操作情報の処理は停止します。オフにしても保存済みのモデルは削除されません。',
    thirdHeading: '第三者サービス', third2: 'Dodle は Google の Cookie を読み取ったり、設定したり、利用したりしません。また、独自の解析ツールを使用せず、独自の Cookie も設定していません。Google 検索およびホスティング事業者は、それぞれの方針に基づいてデータを処理する場合があります。',
    hostingHeading: 'ホスティングのアクセスログ', hosting: 'ウェブサイトのホスティング事業者は、ページを配信するために必要なリクエストを受け取ります。事業者は、IP アドレス、リクエスト日時、アクセスしたページ、ブラウザー情報などをサーバーログに記録する場合があります。事業者とログの保存期間はサイトのホスティング設定によって異なります。詳細は事業者のプライバシー情報をご確認ください。',
    changesHeading: '変更とお問い合わせ', changesBefore: 'サイトまたはサービスの変更に伴い、このポリシーを更新することがあります。ポリシーに関する質問は、運営者まで', repository: 'Dodle Web プロジェクトリポジトリ', changesAfter: 'を通じてお問い合わせください。公開された課題には機微な個人情報を投稿しないでください。', footerPrivacy: 'プライバシー'
  },
  zh: {
    pageTitle: '隐私 - dodle', description: 'Dodle 搜索隐私政策', navLabel: '主导航', home: '首页', languageLabel: '选择语言', heading: '隐私', updated: '最后更新：',
    intro: 'Dodle 是一个静态搜索主页。使用时无需创建账户。本页面说明访问 Dodle 和使用搜索功能时会发生什么。',
    searchHeading: '搜索', searchBefore: '提交搜索后，Dodle 会将您输入的完整查询（包括 site: 或 filetype: 等运算符）发送到 Google 搜索。根据您的浏览器设置，Google 还可能收到您的 IP 地址、浏览器信息和 Cookie 等信息。Google 会按照其', googlePrivacy: '隐私政策',
    searchChoice: '默认搜索引擎是 Google。如果您在搜索设置中选择 DuckDuckGo、Brave Search 或 Bing，查询将改为发送到该服务，并由其按照自身的隐私政策处理您的信息。', storageSettings: '您选择的搜索引擎、是否在新标签页打开结果以及 Noe 设置也会保存在本地。如果您在搜索设置中开启“最近的搜索”，Dodle 会在此设备上保存最多八条最近的查询，以便浏览器提供搜索建议；该功能默认关闭，您可以随时清除。', storageHeading: '浏览器存储与交互', storage1: 'Dodle 会将主题偏好、语言偏好和 Noe 模型保存在浏览器的本地存储中。页面还会在浏览器中处理指针、键盘、滚动、触摸和焦点活动，以运行 Noe 体验。网站代码不会将这些交互信号发送到 Dodle 服务器。', storage2: '这些信息保存在您的设备上，不会关联到 Dodle 账户。您可以在浏览器中清除此网站的数据来删除它们；清除后，已保存的偏好设置也会重置。',
    storageNoe: '您可以在主页关闭 Noe。Dodle 会在本地保存此设置并停止为 Noe 处理活动；关闭 Noe 不会删除已有模型。',
    thirdHeading: '第三方服务', third2: 'Dodle 不会读取、设置或使用 Google Cookie。Dodle 目前不使用自有分析工具，也不设置自有 Cookie。Google 搜索和托管服务提供商可能按照各自的做法处理数据。',
    hostingHeading: '托管日志', hosting: '托管本网站的服务提供商会收到用于传送网页的请求。服务提供商可能会在服务器日志中记录 IP 地址、请求时间、访问的页面和浏览器信息等。服务提供商及日志保留期限取决于网站的托管配置；详情请查阅该服务提供商的隐私说明。',
    changesHeading: '政策变更与问题', changesBefore: '如果网站或服务发生变化，我们可能会更新本政策。如有关于本政策的问题，请通过', repository: 'Dodle Web 项目仓库', changesAfter: '联系运营者。请勿在公开议题中发布敏感个人信息。', footerPrivacy: '隐私'
  },
  th: {
    pageTitle: 'ความเป็นส่วนตัว - dodle', description: 'นโยบายความเป็นส่วนตัวของ Dodle Search', navLabel: 'การนำทางหลัก', home: 'หน้าแรก', languageLabel: 'เลือกภาษา', heading: 'ความเป็นส่วนตัว', updated: 'อัปเดตล่าสุด:',
    intro: 'Dodle เป็นหน้าเว็บค้นหาแบบสแตติก คุณไม่จำเป็นต้องมีบัญชีเพื่อใช้งาน หน้านี้อธิบายสิ่งที่เกิดขึ้นเมื่อคุณเข้าชม Dodle และใช้ฟังก์ชันค้นหา',
    searchHeading: 'การค้นหา', searchBefore: 'เมื่อคุณส่งคำค้น Dodle จะส่งคำค้นทั้งหมดที่คุณป้อน รวมถึงตัวดำเนินการ เช่น site: หรือ filetype: ไปยัง Google Search นอกจากนี้ Google อาจได้รับข้อมูล เช่น ที่อยู่ IP รายละเอียดเบราว์เซอร์ และคุกกี้ ตามการตั้งค่าเบราว์เซอร์ของคุณ Google จัดการข้อมูลดังกล่าวตาม', googlePrivacy: 'นโยบายความเป็นส่วนตัว',
    searchChoice: 'เสิร์ชเอนจินเริ่มต้นคือ Google หากคุณเลือก DuckDuckGo, Brave Search หรือ Bing ในการตั้งค่าการค้นหา คำค้นของคุณจะถูกส่งไปยังบริการนั้นแทน และบริการนั้นจะจัดการข้อมูลตามนโยบายความเป็นส่วนตัวของตนเอง', storageSettings: 'ตัวเลือกเสิร์ชเอนจิน การเปิดในแท็บใหม่ และ Noe ก็ถูกจัดเก็บไว้ในเครื่องด้วย หากคุณเปิดการค้นหาล่าสุดในการตั้งค่าการค้นหา Dodle จะเก็บคำค้นล่าสุดสูงสุดแปดรายการไว้บนอุปกรณ์นี้เพื่อให้เบราว์เซอร์แนะนำได้ ฟีเจอร์นี้ปิดไว้เป็นค่าเริ่มต้นและล้างได้ทุกเมื่อ', storageHeading: 'พื้นที่จัดเก็บในเบราว์เซอร์และการโต้ตอบ', storage1: 'Dodle จัดเก็บการตั้งค่าธีม ภาษา และโมเดล Noe ไว้ในพื้นที่จัดเก็บในเบราว์เซอร์ของคุณ หน้านี้ยังประมวลผลกิจกรรมตัวชี้ เมาส์ แป้นพิมพ์ การเลื่อน การสัมผัส และโฟกัสภายในเบราว์เซอร์เพื่อให้ Noe ทำงานได้ โค้ดของเว็บไซต์จะไม่ส่งสัญญาณการโต้ตอบเหล่านี้ไปยังเซิร์ฟเวอร์ของ Dodle', storage2: 'ข้อมูลนี้จัดเก็บไว้บนอุปกรณ์ของคุณ ไม่ได้อยู่ในบัญชี Dodle คุณลบข้อมูลได้โดยล้างข้อมูลเว็บไซต์นี้ในเบราว์เซอร์ การล้างข้อมูลจะรีเซ็ตการตั้งค่าที่บันทึกไว้ด้วย',
    storageNoe: 'คุณปิด Noe ได้ที่หน้าแรก Dodle จะบันทึกการตั้งค่านี้ในเครื่องและหยุดประมวลผลกิจกรรมสำหรับ Noe การปิดจะไม่ลบโมเดลที่มีอยู่',
    thirdHeading: 'บริการจากบุคคลที่สาม', third2: 'Dodle จะไม่อ่าน ตั้งค่า หรือใช้คุกกี้ของ Google และไม่ได้ใช้เครื่องมือวิเคราะห์ข้อมูลของตนเองหรือกำหนดคุกกี้ของตนเอง Google Search และผู้ให้บริการโฮสติ้งอาจประมวลผลข้อมูลตามแนวทางของแต่ละราย',
    hostingHeading: 'บันทึกของผู้ให้บริการโฮสติ้ง', hosting: 'ผู้ให้บริการโฮสติ้งเว็บไซต์นี้ได้รับคำขอที่จำเป็นต่อการส่งหน้าเว็บ ผู้ให้บริการอาจบันทึกข้อมูล เช่น ที่อยู่ IP เวลาที่ส่งคำขอ หน้าที่เข้าชม และรายละเอียดเบราว์เซอร์ไว้ในบันทึกเซิร์ฟเวอร์ ผู้ให้บริการและระยะเวลาการเก็บบันทึกขึ้นอยู่กับการตั้งค่าโฮสติ้งของเว็บไซต์ โปรดดูข้อมูลความเป็นส่วนตัวของผู้ให้บริการเพื่อทราบรายละเอียด',
    changesHeading: 'การเปลี่ยนแปลงและคำถาม', changesBefore: 'เราอาจปรับปรุงนโยบายนี้เมื่อเว็บไซต์หรือบริการมีการเปลี่ยนแปลง หากมีคำถามเกี่ยวกับนโยบายนี้ โปรดติดต่อผู้ดูแลผ่าน', repository: 'คลังโครงการ Dodle Web', changesAfter: 'โปรดอย่าโพสต์ข้อมูลส่วนบุคคลที่ละเอียดอ่อนในประเด็นสาธารณะ', footerPrivacy: 'ความเป็นส่วนตัว'
  },
  ko: {
    pageTitle: '개인정보 보호 - dodle', description: 'Dodle 검색 개인정보 처리방침', navLabel: '주요 탐색', home: '홈', languageLabel: '언어 선택', heading: '개인정보 보호', updated: '최종 업데이트:',
    intro: 'Dodle은 정적 검색 홈페이지입니다. 이용을 위해 계정이 필요하지 않습니다. 이 페이지에서는 Dodle 방문 및 검색 기능 이용 시 정보가 어떻게 처리되는지 설명합니다.',
    searchHeading: '검색', searchBefore: '검색을 제출하면 Dodle은 site: 또는 filetype: 같은 연산자를 포함해 입력한 전체 검색어를 Google 검색으로 보냅니다. 브라우저 설정에 따라 IP 주소, 브라우저 정보, 쿠키 등의 정보도 Google에 전달될 수 있습니다. Google은 해당 정보를 자체', googlePrivacy: '개인정보처리방침',
    searchChoice: '기본 검색 엔진은 Google입니다. 검색 설정에서 DuckDuckGo, Brave Search 또는 Bing을 선택하면 검색어가 해당 서비스로 전송되며, 해당 서비스가 자체 개인정보 처리방침에 따라 정보를 처리합니다.', storageSettings: '검색 엔진, 새 탭 열기, Noe 설정도 기기에 저장됩니다. 검색 설정에서 최근 검색을 켜면 브라우저가 추천으로 보여 줄 수 있도록 최근 검색어를 최대 8개까지 이 기기에 저장합니다. 이 기능은 기본적으로 꺼져 있으며 언제든 지울 수 있습니다.', storageHeading: '브라우저 저장소 및 상호작용', storage1: 'Dodle은 테마와 언어 설정, Noe 모델을 브라우저의 로컬 저장소에 저장합니다. 또한 Noe 기능을 실행하기 위해 포인터, 키보드, 스크롤, 터치, 포커스 활동을 브라우저 내에서 처리합니다. 사이트 코드는 이러한 상호작용 신호를 Dodle 서버로 보내지 않습니다.', storage2: '이 정보는 Dodle 계정이 아니라 사용자의 기기에 저장됩니다. 브라우저에서 이 사이트의 데이터를 삭제하면 정보를 지울 수 있으며, 저장된 설정도 초기화됩니다.',
    storageNoe: '홈페이지에서 Noe를 끌 수 있습니다. Dodle은 이 설정을 기기에 저장하고 Noe를 위한 활동 처리를 중지합니다. 꺼도 기존 모델은 삭제되지 않습니다.',
    thirdHeading: '제3자 서비스', third2: 'Dodle은 Google 쿠키를 읽거나 설정하거나 사용하지 않습니다. 현재 자체 분석 도구를 사용하거나 자체 쿠키를 설정하지 않습니다. Google 검색과 호스팅 제공업체는 각자의 정책에 따라 데이터를 처리할 수 있습니다.',
    hostingHeading: '호스팅 로그', hosting: '이 웹사이트의 호스팅 제공업체는 페이지 제공에 필요한 요청을 받습니다. 제공업체는 IP 주소, 요청 시간, 요청한 페이지, 브라우저 정보 등을 서버 로그에 기록할 수 있습니다. 제공업체와 로그 보관 기간은 사이트의 호스팅 구성에 따라 다르므로 자세한 내용은 해당 제공업체의 개인정보 안내를 확인하세요.',
    changesHeading: '변경 사항 및 문의', changesBefore: '사이트나 서비스가 변경되면 이 방침을 업데이트할 수 있습니다. 이 방침에 관한 질문은 다음', repository: 'Dodle Web 프로젝트 저장소', changesAfter: '를 통해 운영자에게 문의하세요. 공개 이슈에 민감한 개인정보를 게시하지 마세요.', footerPrivacy: '개인정보 보호'
  },
  fr: {
    pageTitle: 'Confidentialité - dodle', description: 'Politique de confidentialité de Dodle Search', navLabel: 'Navigation principale', home: 'Accueil', languageLabel: 'Choisir la langue', heading: 'Confidentialité', updated: 'Dernière mise à jour :',
    intro: 'Dodle est une page d’accueil de recherche statique. Aucun compte n’est nécessaire pour l’utiliser. Cette page explique ce qui se passe lorsque vous consultez Dodle et utilisez ses fonctions de recherche.',
    searchHeading: 'Recherches', searchBefore: 'Lorsque vous lancez une recherche, Dodle transmet à Google Search l’intégralité de la requête saisie, y compris les opérateurs tels que site: ou filetype:. Selon les paramètres de votre navigateur, Google peut également recevoir votre adresse IP, des détails sur votre navigateur et des cookies. Google traite ces informations conformément à sa ', googlePrivacy: 'politique de confidentialité',
    searchChoice: 'Google est le moteur de recherche par défaut. Si vous choisissez DuckDuckGo, Brave Search ou Bing dans les paramètres de recherche, votre requête est envoyée à ce service, qui traite vos informations selon sa propre politique de confidentialité.', storageSettings: 'Vos choix de moteur de recherche, d’ouverture dans un nouvel onglet et de Noe sont également enregistrés localement. Si vous activez les recherches récentes dans les paramètres de recherche, Dodle conserve jusqu’à huit de vos dernières requêtes sur cet appareil afin que le navigateur puisse les suggérer ; cette option est désactivée par défaut et peut être effacée à tout moment.', storageHeading: 'Stockage dans le navigateur et interactions', storage1: 'Dodle enregistre vos préférences de thème et de langue ainsi que le modèle Noe dans le stockage local de votre navigateur. La page traite également dans votre navigateur les mouvements du pointeur, les activités du clavier, le défilement, les interactions tactiles et la mise au point afin de faire fonctionner l’expérience Noe. Le code du site n’envoie pas ces signaux d’interaction à un serveur Dodle.', storage2: 'Ces informations sont enregistrées sur votre appareil et non dans un compte Dodle. Vous pouvez les supprimer en effaçant les données de ce site dans votre navigateur. Cette opération réinitialise également les préférences enregistrées.',
    storageNoe: 'Vous pouvez désactiver Noe sur la page d’accueil. Dodle enregistre ce choix localement et cesse de traiter les activités pour Noe ; la désactivation ne supprime pas un modèle existant.',
    thirdHeading: 'Services tiers', third2: 'Dodle ne lit, ne dépose ni n’utilise de cookies Google. Dodle n’utilise actuellement aucun outil d’analyse qui lui soit propre et ne dépose pas ses propres cookies. Google Search et l’hébergeur peuvent traiter des données selon leurs propres pratiques.',
    hostingHeading: 'Journaux d’hébergement', hosting: 'L’hébergeur de ce site reçoit les requêtes nécessaires à l’affichage des pages. Il peut consigner dans ses journaux des informations telles que les adresses IP, les heures des requêtes, les pages demandées et les détails du navigateur. L’hébergeur et la durée de conservation dépendent de la configuration d’hébergement du site ; consultez les informations de confidentialité de cet hébergeur pour en savoir plus.',
    changesHeading: 'Modifications et questions', changesBefore: 'Cette politique peut être mise à jour si le site ou ses services évoluent. Pour toute question à son sujet, contactez l’exploitant via le ', repository: 'dépôt du projet Dodle Web', changesAfter: '. Ne publiez pas d’informations personnelles sensibles dans des discussions publiques.', footerPrivacy: 'Confidentialité'
  },
  de: {
    pageTitle: 'Datenschutz - dodle', description: 'Datenschutzerklärung für Dodle Search', navLabel: 'Hauptnavigation', home: 'Startseite', languageLabel: 'Sprache auswählen', heading: 'Datenschutz', updated: 'Zuletzt aktualisiert:',
    intro: 'Dodle ist eine statische Suchstartseite. Für die Nutzung ist kein Konto erforderlich. Auf dieser Seite erfahren Sie, was beim Besuch von Dodle und bei der Nutzung der Suchfunktionen geschieht.',
    searchHeading: 'Suchanfragen', searchBefore: 'Wenn Sie eine Suche absenden, übermittelt Dodle Ihre vollständige Eingabe einschließlich Operatoren wie site: oder filetype: an Google Search. Je nach Browsereinstellungen kann Google außerdem Ihre IP-Adresse, Browserinformationen und Cookies erhalten. Google verarbeitet diese Informationen gemäß der eigenen ', googlePrivacy: 'Datenschutzerklärung',
    searchChoice: 'Standardmäßig wird Google verwendet. Wenn Sie in den Sucheinstellungen DuckDuckGo, Brave Search oder Bing auswählen, wird Ihre Suchanfrage stattdessen an diesen Dienst gesendet, der Ihre Daten gemäß seiner eigenen Datenschutzerklärung verarbeitet.', storageSettings: 'Auch Ihre Auswahl von Suchmaschine, neuem Tab und Noe wird lokal gespeichert. Wenn Sie in den Sucheinstellungen die letzten Suchen aktivieren, speichert Dodle bis zu acht Ihrer letzten Anfragen auf diesem Gerät, damit der Browser sie vorschlagen kann. Die Funktion ist standardmäßig deaktiviert und lässt sich jederzeit löschen.', storageHeading: 'Browserspeicher und Interaktionen', storage1: 'Dodle speichert Ihre Design- und Spracheinstellungen sowie das Noe-Modell im lokalen Speicher Ihres Browsers. Außerdem verarbeitet die Seite Zeiger-, Tastatur-, Scroll-, Touch- und Fokusaktivitäten in Ihrem Browser, damit die Noe-Funktion ausgeführt werden kann. Der Website-Code sendet diese Interaktionssignale nicht an einen Dodle-Server.', storage2: 'Diese Informationen werden auf Ihrem Gerät und nicht in einem Dodle-Konto gespeichert. Sie können sie entfernen, indem Sie die Daten dieser Website in Ihrem Browser löschen. Dabei werden auch gespeicherte Einstellungen zurückgesetzt.',
    storageNoe: 'Sie können Noe auf der Startseite ausschalten. Dodle speichert diese Einstellung lokal und verarbeitet keine Aktivitäten mehr für Noe; ein vorhandenes Modell wird dabei nicht gelöscht.',
    thirdHeading: 'Dienste von Drittanbietern', third2: 'Dodle liest, setzt oder verwendet keine Google-Cookies. Dodle verwendet derzeit keine eigenen Analysetools und setzt keine eigenen Cookies. Google Search und der Hosting-Anbieter können Daten gemäß ihren eigenen Verfahren verarbeiten.',
    hostingHeading: 'Hosting-Protokolle', hosting: 'Der Anbieter, bei dem diese Website gehostet wird, erhält die für die Bereitstellung der Seiten erforderlichen Anfragen. Der Anbieter kann Informationen wie IP-Adressen, Zeitpunkte der Anfragen, aufgerufene Seiten und Browserinformationen in Serverprotokollen speichern. Anbieter und Speicherdauer hängen von der Hosting-Konfiguration der Website ab. Einzelheiten finden Sie in den Datenschutzhinweisen des Anbieters.',
    changesHeading: 'Änderungen und Fragen', changesBefore: 'Diese Erklärung kann aktualisiert werden, wenn sich die Website oder ihre Dienste ändern. Bei Fragen zu dieser Erklärung können Sie den Betreiber über das ', repository: 'Dodle-Web-Projektrepository', changesAfter: ' kontaktieren. Bitte veröffentlichen Sie keine sensiblen personenbezogenen Daten in öffentlichen Issues.', footerPrivacy: 'Datenschutz'
  }
};

const languageToggle = document.querySelector('.language-toggle');
const languageMenu = document.querySelector('.language-menu');
const languageOptions = [...document.querySelectorAll('[data-language]')];

function applyPrivacyLanguage(language, savePreference = false) {
  const selectedLanguage = privacyTranslations[language] ? language : 'en';
  const translation = privacyTranslations[selectedLanguage];

  document.documentElement.lang = selectedLanguage;
  document.title = translation.pageTitle;
  languageToggle.textContent = languageOptions.find(option => option.dataset.language === selectedLanguage).textContent;
  languageToggle.setAttribute('aria-label', `${languageToggle.textContent}, ${translation.languageLabel}`);
  languageMenu.setAttribute('aria-label', translation.languageLabel);
  languageOptions.forEach(option => option.setAttribute('aria-selected', String(option.dataset.language === selectedLanguage)));

  document.querySelectorAll('[data-i18n]').forEach(element => {
    element.textContent = translation[element.dataset.i18n];
  });
  document.querySelectorAll('[data-i18n-aria]').forEach(element => {
    element.setAttribute('aria-label', translation[element.dataset.i18nAria]);
  });
  document.querySelector('[data-i18n-meta="description"]').content = translation.description;

  if (savePreference) {
    try {
      localStorage.setItem('dodle-language', selectedLanguage);
    } catch {}
  }
}

window.initLanguageMenu(languageToggle, languageMenu, languageOptions, language => applyPrivacyLanguage(language, true));

applyPrivacyLanguage(window.dodleLanguage());