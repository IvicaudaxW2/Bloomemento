import { xsStrings } from './locale-data.js'
import { xsLanguageNames } from './locale.js'
// Common actions used in the collection, original, card and cover views.
const xsPageKeys='票根|竖排|封面|上传封面|原作|原作名|英文名|编辑原作|添加二创|我的同人收藏|二创标题|分类|我的评分|我的点评|全部平台|全部作者|未评|查看原帖|新建系列|多图分享|默认排序|最近收藏|已完结|连载中|存入收藏'.split('|')
const xsPageLabels={
hi:'टिकट|रीढ़|कवर|कवर अपलोड करें|मूल कृति|मूल शीर्षक|अंग्रेज़ी नाम|मूल कृति संपादित करें|प्रशंसक रचना जोड़ें|मेरी प्रशंसक रचनाएँ|रचना का शीर्षक|श्रेणी|मेरी रेटिंग|मेरी राय|सभी प्लेटफ़ॉर्म|सभी लेखक|बिना रेटिंग|मूल पोस्ट देखें|नई शृंखला|कई चित्र साझा करें|डिफ़ॉल्ट क्रम|हाल में जोड़ा|पूर्ण|जारी|संग्रह में सहेजें',
fil:'Mga tiket|Mga gulugod|Pabalat|Mag-upload ng pabalat|Orihinal|Pamagat|Pamagat sa Ingles|I-edit ang akda|Magdagdag ng likhang fan|Mga likhang fan ko|Pamagat ng likha|Kategorya|Marka ko|Puna ko|Lahat ng platform|Lahat ng may-akda|Walang marka|Tingnan ang post|Bagong serye|Magbahagi ng mga larawan|Karaniwang ayos|Pinakabago|Tapos na|Patuloy|I-save sa koleksiyon',
ur:'ٹکٹ|جلدیں|سرورق|سرورق اپ لوڈ کریں|اصل تخلیق|اصل عنوان|انگریزی نام|اصل تخلیق میں ترمیم|مداح کی تخلیق شامل کریں|مداحوں کی تخلیقات|تخلیق کا عنوان|زمرہ|میری درجہ بندی|میری رائے|تمام پلیٹ فارم|تمام مصنفین|بغیر درجہ بندی|اصل پوسٹ دیکھیں|نیا سلسلہ|تصاویر شیئر کریں|طے شدہ ترتیب|تازہ ترین|مکمل|جاری|مجموعے میں محفوظ کریں',
am:'ትኬት|ጀርባ|ሽፋን|ሽፋን ስቀል|ዋና ሥራ|ርዕስ|የእንግሊዝኛ ርዕስ|ሥራ አርትዕ|የደጋፊ ሥራ ጨምር|የደጋፊዎች ሥራዎች|ርዕስ|ምድብ|የእኔ ደረጃ|የእኔ አስተያየት|ሁሉም መድረኮች|ሁሉም ደራሲያን|ያልተመዘነ|ልጥፍ ክፈት|አዲስ ተከታታይ|ምስሎች አጋራ|መደበኛ|የቅርብ|ያለቀ|በሂደት ላይ|አስቀምጥ',
ar:'تذاكر|رفوف|الغلاف|رفع غلاف|العمل الأصلي|عنوان العمل|العنوان بالإنجليزية|تعديل العمل|إضافة عمل معجب|أعمال المعجبين|العنوان|التصنيف|تقييمي|تعليقي|كل المنصات|كل المؤلفين|بلا تقييم|عرض المنشور|سلسلة جديدة|مشاركة صور|الترتيب الافتراضي|الأحدث|مكتمل|مستمر|حفظ في المجموعة',
be:'Квіткі|Карашкі|Вокладка|Дадаць вокладку|Арыгінал|Назва твора|Назва па-англійску|Змяніць твор|Дадаць фан-твор|Мае фан-творы|Назва|Катэгорыя|Мая адзнака|Мой водгук|Усе платформы|Усе аўтары|Без адзнакі|Адкрыць допіс|Новая серыя|Падзяліцца выявамі|Стандартны парадак|Нядаўнія|Завершана|У працэсе|У калекцыю',
bg:'Билети|Гръбчета|Корица|Качи корица|Оригинал|Заглавие|Английско заглавие|Редакция|Добави фен творба|Фен творби|Заглавие|Категория|Моята оценка|Моят отзив|Всички платформи|Всички автори|Без оценка|Отвори публикацията|Нова поредица|Сподели снимки|По подразбиране|Последни|Завършено|В процес|В колекцията',
bn:'টিকিট|মলাট|প্রচ্ছদ|প্রচ্ছদ আপলোড|মূল কাজ|নাম|ইংরেজি নাম|সম্পাদনা|ভক্তের কাজ যোগ করুন|ভক্তের কাজ|শিরোনাম|বিভাগ|আমার রেটিং|আমার মতামত|সব প্ল্যাটফর্ম|সব লেখক|রেটিং নেই|মূল পোস্ট দেখুন|নতুন সিরিজ|ছবি শেয়ার|স্বাভাবিক ক্রম|সাম্প্রতিক|সম্পূর্ণ|চলমান|সংগ্রহে রাখুন',
ca:'Entrades|Lloms|Portada|Puja portada|Obra|Títol|Títol en anglès|Edita obra|Afegeix creació|Creacions de fans|Títol|Categoria|Puntuació|Ressenya|Totes les plataformes|Tots els autors|Sense puntuació|Obre la publicació|Nova sèrie|Comparteix imatges|Ordre predeterminat|Recents|Acabada|En curs|Desa a la col·lecció',
cs:'Vstupenky|Hřbety|Obálka|Nahrát obálku|Předloha|Název díla|Anglický název|Upravit dílo|Přidat tvorbu|Fanouškovská tvorba|Název|Kategorie|Mé hodnocení|Moje recenze|Všechny platformy|Všichni autoři|Nehodnoceno|Otevřít příspěvek|Nová série|Sdílet obrázky|Výchozí řazení|Nedávné|Dokončeno|Vychází|Uložit do sbírky',
da:'Billetter|Rygge|Forside|Upload forside|Værk|Titel|Engelsk titel|Rediger værk|Tilføj fanværk|Mine fanværker|Titel|Kategori|Min vurdering|Min anmeldelse|Alle platforme|Alle forfattere|Ikke bedømt|Vis opslag|Ny serie|Del billeder|Standard|Seneste|Afsluttet|I gang|Gem i samlingen',
de:'Tickets|Rücken|Cover|Cover hochladen|Original|Titel|Englischer Titel|Werk bearbeiten|Fanwerk hinzufügen|Meine Fanwerke|Titel des Fanwerks|Kategorie|Meine Bewertung|Meine Rezension|Alle Plattformen|Alle Autoren|Unbewertet|Beitrag öffnen|Neue Reihe|Bilder teilen|Standard|Zuletzt hinzugefügt|Abgeschlossen|Laufend|Zur Sammlung',
el:'Εισιτήρια|Ράχες|Εξώφυλλο|Μεταφόρτωση εξωφύλλου|Πρωτότυπο|Τίτλος|Αγγλικός τίτλος|Επεξεργασία έργου|Προσθήκη δημιουργίας|Έργα θαυμαστών|Τίτλος|Κατηγορία|Βαθμολογία μου|Κριτική μου|Όλες οι πλατφόρμες|Όλοι οι δημιουργοί|Χωρίς βαθμό|Προβολή ανάρτησης|Νέα σειρά|Κοινοποίηση εικόνων|Προεπιλογή|Πρόσφατα|Ολοκληρωμένο|Σε εξέλιξη|Αποθήκευση στη συλλογή',
es:'Entradas|Lomos|Portada|Subir portada|Obra original|Título|Título en inglés|Editar obra|Añadir creación|Mis obras de fans|Título de la creación|Categoría|Mi puntuación|Mi reseña|Todas las plataformas|Todos los autores|Sin valorar|Ver publicación|Nueva serie|Compartir imágenes|Orden predeterminado|Recientes|Terminada|En curso|Guardar en la colección',
fa:'بلیت‌ها|عطف‌ها|جلد|بارگذاری جلد|اثر اصلی|عنوان اثر|عنوان انگلیسی|ویرایش اثر|افزودن اثر هواداری|آثار هواداری|عنوان|دسته|امتیاز من|دیدگاه من|همهٔ سکوها|همهٔ نویسندگان|بدون امتیاز|دیدن نوشته|مجموعهٔ تازه|اشتراک تصاویر|پیش‌فرض|تازه‌ها|کامل|ادامه‌دار|ذخیره در مجموعه',
fi:'Liput|Selät|Kansi|Lisää kansi|Alkuteos|Nimi|Nimi englanniksi|Muokkaa teosta|Lisää faniteos|Faniteokseni|Nimi|Luokka|Arvosanani|Arvioni|Kaikki alustat|Kaikki tekijät|Ei arviota|Näytä julkaisu|Uusi sarja|Jaa kuvia|Oletus|Uusimmat|Valmis|Kesken|Tallenna kokoelmaan',
fr:'Billets|Tranches|Couverture|Importer une couverture|Œuvre|Titre|Titre anglais|Modifier l’œuvre|Ajouter une création|Mes créations de fans|Titre de la création|Catégorie|Ma note|Mon avis|Toutes les plateformes|Tous les auteurs|Sans note|Voir la publication|Nouvelle série|Partager des images|Ordre par défaut|Ajouts récents|Terminée|En cours|Ajouter à la collection',
ga:'Ticéid|Dromanna|Clúdach|Uaslódáil clúdach|Bunsaothar|Teideal|Teideal Béarla|Cuir in eagar|Cuir saothar lucht leanúna leis|Saothair lucht leanúna|Teideal|Catagóir|Mo rátáil|Mo léirmheas|Gach ardán|Gach údar|Gan rátáil|Oscail an postáil|Sraith nua|Comhroinn íomhánna|Réamhshocrú|Is déanaí|Críochnaithe|Ar siúl|Sábháil sa bhailiúchán',
gl:'Entradas|Lombos|Portada|Subir portada|Obra orixinal|Título|Título en inglés|Editar obra|Engadir creación|Creacións de fans|Título|Categoría|A miña puntuación|A miña opinión|Todas as plataformas|Todos os autores|Sen valorar|Ver publicación|Nova serie|Compartir imaxes|Orde predeterminada|Recentes|Rematada|En curso|Gardar na colección',
he:'כרטיסים|שדרות|כריכה|העלאת כריכה|יצירה מקורית|כותרת|שם באנגלית|עריכת יצירה|הוספת יצירת מעריצים|יצירות מעריצים|כותרת|קטגוריה|הדירוג שלי|הביקורת שלי|כל הפלטפורמות|כל היוצרים|ללא דירוג|הצגת הפוסט|סדרה חדשה|שיתוף תמונות|סדר רגיל|אחרונים|הושלם|מתמשך|שמירה באוסף',
hu:'Jegyek|Gerincek|Borító|Borító feltöltése|Eredeti mű|Cím|Angol cím|Mű szerkesztése|Rajongói mű hozzáadása|Rajongói művek|Cím|Kategória|Értékelésem|Véleményem|Minden platform|Minden szerző|Nincs értékelés|Bejegyzés megnyitása|Új sorozat|Képek megosztása|Alapértelmezett|Legújabb|Befejezett|Folyamatban|Gyűjteménybe',
id:'Tiket|Punggung|Sampul|Unggah sampul|Karya asli|Judul|Judul Inggris|Edit karya|Tambah karya penggemar|Karya penggemar|Judul|Kategori|Nilai saya|Ulasan saya|Semua platform|Semua penulis|Belum dinilai|Buka postingan|Seri baru|Bagikan gambar|Urutan standar|Terbaru|Selesai|Berlanjut|Simpan ke koleksi',
it:'Biglietti|Dorsi|Copertina|Carica copertina|Opera originale|Titolo|Titolo inglese|Modifica opera|Aggiungi creazione|Le mie opere dei fan|Titolo|Categoria|Il mio voto|La mia recensione|Tutte le piattaforme|Tutti gli autori|Senza voto|Apri post|Nuova serie|Condividi immagini|Ordine predefinito|Recenti|Conclusa|In corso|Salva nella raccolta',
ka:'ბილეთები|ყუები|ყდა|ყდის ატვირთვა|ორიგინალი|სახელი|ინგლისური სახელი|რედაქტირება|ფანის ნამუშევრის დამატება|ფანების ნამუშევრები|სახელი|კატეგორია|ჩემი შეფასება|ჩემი აზრი|ყველა პლატფორმა|ყველა ავტორი|შეფასების გარეშე|პოსტის გახსნა|ახალი სერია|სურათების გაზიარება|ნაგულისხმევი|ბოლო|დასრულებული|მიმდინარე|კოლექციაში შენახვა',
kab:'Itikiyen|Iɛraren|Taɣlaft|Sali taɣlaft|Amahil|Azwel|Azwel s teglizit|Ẓreg amahil|Rnu asnulfu|Isnulfa|Azwel|Taggayt|Tazmilt-iw|Awennit-iw|Akk tiɣerɣar|Akk imeskaren|War tazmilt|Ldi tasuffeɣt|Amazrar amaynut|Bḍu tugniwin|Amezwer amezwer|Inegura|Ifukk|Yettkemmil|Sekles deg tegrumma',
km:'សំបុត្រ|ខ្នងសៀវភៅ|គម្រប|ដាក់គម្រប|ស្នាដៃដើម|ចំណងជើង|ឈ្មោះអង់គ្លេស|កែសម្រួល|បន្ថែមស្នាដៃអ្នកគាំទ្រ|ស្នាដៃអ្នកគាំទ្រ|ចំណងជើង|ប្រភេទ|ពិន្ទុខ្ញុំ|មតិខ្ញុំ|គ្រប់វេទិកា|អ្នកនិពន្ធទាំងអស់|មិនទាន់វាយតម្លៃ|មើលប្រកាស|ស៊េរីថ្មី|ចែករំលែករូបភាព|លំដាប់ធម្មតា|ថ្មីៗ|ចប់|កំពុងបន្ត|រក្សាទុកក្នុងបណ្ដុំ',
lv:'Biļetes|Muguriņas|Vāks|Augšupielādēt vāku|Oriģināls|Nosaukums|Angļu nosaukums|Rediģēt darbu|Pievienot fanu darbu|Fanu darbi|Nosaukums|Kategorija|Mans vērtējums|Mana atsauksme|Visas platformas|Visi autori|Bez vērtējuma|Skatīt ierakstu|Jauna sērija|Kopīgot attēlus|Noklusējums|Jaunākie|Pabeigts|Turpinās|Saglabāt kolekcijā',
ms:'Tiket|Tulang buku|Kulit|Muat naik kulit|Karya asal|Tajuk|Tajuk Inggeris|Sunting karya|Tambah karya peminat|Karya peminat|Tajuk|Kategori|Penilaian saya|Ulasan saya|Semua platform|Semua penulis|Belum dinilai|Lihat hantaran|Siri baharu|Kongsi imej|Lalai|Terkini|Tamat|Berterusan|Simpan dalam koleksi',
ne:'टिकट|ढाड|आवरण|आवरण अपलोड|मूल कृति|शीर्षक|अङ्ग्रेजी शीर्षक|सम्पादन|प्रशंसक कृति थप्नुहोस्|प्रशंसक कृति|शीर्षक|वर्ग|मेरो अङ्क|मेरो समीक्षा|सबै प्लेटफर्म|सबै लेखक|अङ्क छैन|पोस्ट हेर्नुहोस्|नयाँ शृङ्खला|तस्बिर साझा गर्नुहोस्|पूर्वनिर्धारित|भर्खरै|समाप्त|जारी|सङ्ग्रहमा राख्नुहोस्',
nl:'Kaartjes|Ruggen|Omslag|Omslag uploaden|Origineel|Titel|Engelse titel|Werk bewerken|Fanwerk toevoegen|Mijn fanwerken|Titel|Categorie|Mijn score|Mijn recensie|Alle platforms|Alle makers|Geen score|Bericht bekijken|Nieuwe serie|Afbeeldingen delen|Standaard|Recent|Afgerond|Lopend|Opslaan in collectie',
no:'Billetter|Rygger|Omslag|Last opp omslag|Original|Tittel|Engelsk tittel|Rediger verk|Legg til fanverk|Mine fanverk|Tittel|Kategori|Min vurdering|Min omtale|Alle plattformer|Alle forfattere|Ikke vurdert|Vis innlegg|Ny serie|Del bilder|Standard|Nylige|Fullført|Pågår|Lagre i samlingen',
pl:'Bilety|Grzbiety|Okładka|Prześlij okładkę|Oryginał|Tytuł|Tytuł angielski|Edytuj utwór|Dodaj pracę fana|Prace fanów|Tytuł|Kategoria|Moja ocena|Moja recenzja|Wszystkie platformy|Wszyscy autorzy|Bez oceny|Zobacz wpis|Nowa seria|Udostępnij obrazy|Domyślnie|Najnowsze|Zakończony|W toku|Zapisz w kolekcji',
'pt-BR':'Ingressos|Lombadas|Capa|Enviar capa|Obra original|Título|Título em inglês|Editar obra|Adicionar criação|Criações de fãs|Título|Categoria|Minha nota|Minha opinião|Todas as plataformas|Todos os autores|Sem nota|Ver publicação|Nova série|Compartilhar imagens|Ordem padrão|Recentes|Concluída|Em andamento|Salvar na coleção',
pt:'Bilhetes|Lombadas|Capa|Carregar capa|Obra original|Título|Título em inglês|Editar obra|Adicionar criação|Criações de fãs|Título|Categoria|A minha nota|A minha opinião|Todas as plataformas|Todos os autores|Sem nota|Ver publicação|Nova série|Partilhar imagens|Ordem predefinida|Recentes|Concluída|Em curso|Guardar na coleção',
ro:'Bilete|Cotoare|Copertă|Încarcă o copertă|Original|Titlu|Titlu în engleză|Editează opera|Adaugă creație|Creații ale fanilor|Titlu|Categorie|Nota mea|Recenzia mea|Toate platformele|Toți autorii|Fără notă|Vezi postarea|Serie nouă|Distribuie imagini|Ordine implicită|Recente|Finalizată|În curs|Salvează în colecție',
ru:'Билеты|Корешки|Обложка|Загрузить обложку|Оригинал|Название|Название на английском|Изменить оригинал|Добавить фан-работу|Мои фан-работы|Название работы|Категория|Моя оценка|Мой отзыв|Все платформы|Все авторы|Без оценки|Открыть пост|Новая серия|Поделиться изображениями|По умолчанию|Недавние|Завершено|В процессе|В коллекцию',
sa:'प्रवेशपत्राणि|पृष्ठानि|आवरणम्|आवरणं योजय|मूलकृतिः|शीर्षकम्|आङ्ग्लशीर्षकम्|सम्पादय|कृतिं योजय|प्रशंसककृतयः|शीर्षकम्|वर्गः|मम मूल्याङ्कनम्|मम समीक्षा|सर्वे मञ्चाः|सर्वे लेखकाः|अमूल्याङ्कितम्|लेखं पश्य|नूतना शृङ्खला|चित्राणि प्रेषय|सामान्यक्रमः|नूतनानि|समाप्तम्|प्रचलति|सङ्ग्रहे रक्ष',
si:'ටිකට්|පොත් පිට|කවරය|කවරය එක් කරන්න|මුල් කෘතිය|මාතෘකාව|ඉංග්‍රීසි නම|සංස්කරණය|රසික නිර්මාණ එක් කරන්න|රසික නිර්මාණ|මාතෘකාව|වර්ගය|මගේ ලකුණු|මගේ අදහස|සියලු වේදිකා|සියලු කතුවරු|ලකුණු නැත|සටහන බලන්න|නව මාලාව|රූප බෙදාගන්න|පෙරනිමි|මෑත|අවසන්|ක්‍රියාත්මකයි|එකතුවට එක් කරන්න',
sk:'Lístky|Chrbty|Obálka|Nahrať obálku|Predloha|Názov|Anglický názov|Upraviť dielo|Pridať tvorbu|Fanúšikovská tvorba|Názov|Kategória|Moje hodnotenie|Moja recenzia|Všetky platformy|Všetci autori|Bez hodnotenia|Otvoriť príspevok|Nová séria|Zdieľať obrázky|Predvolené|Najnovšie|Ukončené|Prebieha|Uložiť do zbierky',
sq:'Bileta|Shpina|Kopertina|Ngarko kopertinë|Origjinali|Titulli|Titulli anglisht|Ndrysho veprën|Shto krijim|Krijime fansash|Titulli|Kategoria|Vlerësimi im|Mendimi im|Të gjitha platformat|Të gjithë autorët|Pa vlerësim|Shiko postimin|Seri e re|Ndaj imazhe|Renditja standarde|Të fundit|Përfunduar|Në vazhdim|Ruaj në koleksion',
sr:'Карте|Хрбати|Корица|Отпреми корицу|Оригинал|Наслов|Енглески наслов|Уреди дело|Додај рад|Радови обожавалаца|Наслов|Категорија|Моја оцена|Мој осврт|Све платформе|Сви аутори|Без оцене|Прикажи објаву|Нова серија|Подели слике|Подразумевано|Недавно|Завршено|У току|Сачувај у збирци',
sv:'Biljetter|Ryggar|Omslag|Ladda upp omslag|Original|Titel|Engelsk titel|Redigera verk|Lägg till fanverk|Mina fanverk|Titel|Kategori|Mitt betyg|Min recension|Alla plattformar|Alla författare|Ej betygsatt|Visa inlägg|Ny serie|Dela bilder|Standardordning|Senaste|Avslutad|Pågående|Spara i samlingen',
ta:'சீட்டுகள்|முதுகுகள்|அட்டை|அட்டையைப் பதிவேற்று|மூலப் படைப்பு|தலைப்பு|ஆங்கிலத் தலைப்பு|திருத்து|ரசிகர் படைப்பைச் சேர்|ரசிகர் படைப்புகள்|தலைப்பு|வகை|என் மதிப்பீடு|என் விமர்சனம்|அனைத்து தளங்கள்|அனைத்து ஆசிரியர்கள்|மதிப்பிடவில்லை|பதிவைப் பார்|புதிய தொடர்|படங்களைப் பகிர்|இயல்புநிலை|சமீபத்தியவை|முடிந்தது|தொடர்கிறது|தொகுப்பில் சேமி',
th:'ตั๋ว|สันปก|ปก|อัปโหลดปก|ต้นฉบับ|ชื่อเรื่อง|ชื่ออังกฤษ|แก้ไขผลงาน|เพิ่มแฟนเวิร์ก|แฟนเวิร์กของฉัน|ชื่อผลงาน|หมวดหมู่|คะแนนของฉัน|รีวิวของฉัน|ทุกแพลตฟอร์ม|ผู้เขียนทั้งหมด|ยังไม่ให้คะแนน|ดูโพสต์|ซีรีส์ใหม่|แชร์รูปภาพ|ค่าเริ่มต้น|ล่าสุด|จบแล้ว|กำลังเขียน|บันทึกในคอลเลกชัน',
tr:'Biletler|Sırtlar|Kapak|Kapak yükle|Orijinal eser|Başlık|İngilizce başlık|Eseri düzenle|Hayran eseri ekle|Hayran eserlerim|Başlık|Kategori|Puanım|Yorumum|Tüm platformlar|Tüm yazarlar|Puan yok|Gönderiyi aç|Yeni seri|Görselleri paylaş|Varsayılan|Son eklenenler|Tamamlandı|Devam ediyor|Koleksiyona kaydet',
uk:'Квитки|Корінці|Обкладинка|Завантажити обкладинку|Оригінал|Назва|Англійська назва|Змінити твір|Додати фанатський твір|Фанатські твори|Назва твору|Категорія|Моя оцінка|Мій відгук|Усі платформи|Усі автори|Без оцінки|Відкрити допис|Нова серія|Поділитися зображеннями|Типове сортування|Нещодавні|Завершено|У процесі|До колекції',
uz:'Chiptalar|Muqova yonlari|Muqova|Muqova yuklash|Asl asar|Nomi|Inglizcha nomi|Asarni tahrirlash|Muxlis asarini qo‘shish|Muxlislar asarlari|Sarlavha|Turkum|Bahoyim|Fikrim|Barcha platformalar|Barcha mualliflar|Baholanmagan|Postni ochish|Yangi turkum|Rasmlarni ulashish|Standart|Oxirgilar|Tugallangan|Davom etmoqda|To‘plamga saqlash',
vi:'Vé|Gáy|Bìa|Tải bìa lên|Tác phẩm gốc|Tên tác phẩm|Tên tiếng Anh|Sửa tác phẩm|Thêm tác phẩm của fan|Tác phẩm của fan|Tiêu đề|Thể loại|Điểm của tôi|Cảm nhận của tôi|Mọi nền tảng|Tất cả tác giả|Chưa chấm|Xem bài gốc|Bộ mới|Chia sẻ ảnh|Mặc định|Gần đây|Hoàn thành|Đang viết|Thêm vào bộ sưu tập'
}
for(const [code,row] of Object.entries(xsPageLabels)){
 const labels=row.split('|'),dict=xsStrings[code]
 Object.assign(dict,Object.fromEntries(xsPageKeys.map((key,i)=>[key,labels[i]])))
 Object.assign(dict,{'＋ 新建系列':'＋ '+dict['新建系列'],'所属原作':dict['原作'],'二创作者':dict['作者'],'选择原作':dict['原作'],'编辑卡片':dict['管理'],'封面暂缺':dict['封面']+' —','原作封面':dict['封面'],'二创分类':dict['分类'],'票 根':dict['票根'],'确认存入':dict['保存'],'保存设置':dict['保存'],'搜剧名、主角或作者':dict['搜索'],'搜作者、二创或点评':dict['搜索'],'搜作者、原作或二创':dict['搜索'],'搜原作、作者、平台或收藏标题':dict['搜索']})
}


// UI-only translations, authored for Bloomemento. English remains the fallback.
// Keep the row layout aligned with xsActionKeys. qa-language.cjs checks all rows.
const xsActionKeys='年度回顾|已收藏|普通|交叠|退出管理|评分从高到低|评分从低到高|最早收藏|原帖链接|内容概述|继续浏览|备份与恢复|导出完整收藏|从文件恢复|检测缺图|背景风格|选择 like.js 文件，无需登录|手选帖子，或滚动浏览并识别|收藏 · 点赞|订阅|作品 · 书签|篇二创|篇|星|删除票根|清空'.split('|')
const xsActionRows={
 "am":"የዓመቱ ማጠቃለያ|ተቀምጧል|ፍርግርግ|ቁልል|ጨርስ|ከፍተኛ ደረጃ|ዝቅተኛ ደረጃ|የቆዩት ቀድመው|ዋና አገናኝ|ማጠቃለያ|ማሰስ ቀጥል|ምትኬ እና መመለስ|ስብስብ ላክ|ከፋይል መልስ|ሽፋኖችን ፈትሽ|ገጽታ|ሳይገቡ like.js ይምረጡ|ልጥፎችን ይምረጡ ወይም ሲያንሸራትቱ ይለዩ|ተወዳጆች · የተወደዱ|ምዝገባዎች|ሥራዎች · ዕልባቶች|የደጋፊዎች ሥራዎች|ንጥሎች|★|ትኬት ሰርዝ|አጽዳ",
 "ar":"حصاد العام|محفوظ|شبكة|تراكب|تم|الأعلى تقييماً|الأقل تقييماً|الأقدم أولاً|رابط المنشور|ملخص|متابعة التصفح|النسخ الاحتياطي والاستعادة|تصدير المجموعة|استعادة من ملف|فحص الأغلفة|المظهر|اختر like.js دون تسجيل الدخول|اختر المنشورات أو تعرّف عليها عند التمرير|المفضلة · الإعجابات|الاشتراكات|الأعمال · الإشارات المرجعية|أعمال المعجبين|العناصر|★|حذف التذكرة|مسح",
 "be":"Вынікі года|Захавана|Сетка|Стос|Гатова|Найвышэйшыя адзнакі|Найніжэйшыя адзнакі|Спачатку старыя|Спасылка на допіс|Апісанне|Працягнуць прагляд|Копіі і аднаўленне|Экспартаваць калекцыю|Аднавіць з файла|Праверыць вокладкі|Выгляд|Выберыце like.js без уваходу|Выбар уручную або пры прагортванні|Абранае · Падабайкі|Падпіскі|Творы · Закладкі|Фан-творы|Запісы|★|Выдаліць білет|Ачысціць",
 "bg":"Годишен обзор|Запазено|Мрежа|Купчина|Готово|Най-висока оценка|Най-ниска оценка|Най-стари|Връзка към публикацията|Резюме|Продължи прегледа|Архив и възстановяване|Експорт на колекцията|Възстанови от файл|Провери кориците|Изглед|Изберете like.js без вход|Изберете публикации или откривайте при превъртане|Любими · Харесвания|Абонаменти|Творби · Отметки|Фен творби|Записи|★|Изтрий билета|Изчисти",
 "bn":"বছরের স্মৃতি|সংরক্ষিত|গ্রিড|স্তূপ|শেষ|সর্বোচ্চ রেটিং|সর্বনিম্ন রেটিং|পুরোনো আগে|মূল পোস্টের লিংক|সারাংশ|দেখতে থাকুন|ব্যাকআপ ও পুনরুদ্ধার|সংগ্রহ রপ্তানি|ফাইল থেকে পুনরুদ্ধার|প্রচ্ছদ পরীক্ষা|চেহারা|লগইন ছাড়াই like.js বাছুন|পোস্ট বাছুন বা স্ক্রল করার সময় শনাক্ত করুন|প্রিয় · লাইক|সাবস্ক্রিপশন|কাজ · বুকমার্ক|ভক্তদের কাজ|আইটেম|★|টিকিট মুছুন|সাফ করুন",
 "ca":"Resum anual|Desat|Graella|Pila|Fet|Més ben valorats|Menys valorats|Més antics|Enllaç original|Resum|Continua navegant|Còpia i restauració|Exporta la col·lecció|Restaura des d’un fitxer|Comprova les cobertes|Aparença|Tria like.js sense iniciar sessió|Tria publicacions o detecta-les en desplaçar-te|Preferits · M’agrada|Subscripcions|Obres · Marcadors|Creacions de fans|Elements|estrelles|Suprimeix l’entrada|Neteja",
 "cs":"Přehled roku|Uloženo|Mřížka|Stoh|Hotovo|Nejvyšší hodnocení|Nejnižší hodnocení|Nejstarší|Původní odkaz|Shrnutí|Dále procházet|Záloha a obnova|Exportovat sbírku|Obnovit ze souboru|Zkontrolovat obálky|Vzhled|Vyberte like.js bez přihlášení|Vyberte příspěvky nebo je rozpoznejte při posunu|Oblíbené · Líbí se mi|Odběry|Díla · Záložky|Fanouškovská díla|Položky|★|Smazat lístek|Vymazat",
 "da":"Årsoverblik|Gemt|Gitter|Stak|Færdig|Højeste bedømmelse|Laveste bedømmelse|Ældste først|Oprindeligt link|Resumé|Fortsæt med at gennemse|Sikkerhedskopi og gendannelse|Eksportér samling|Gendan fra fil|Kontrollér forsider|Udseende|Vælg like.js uden login|Vælg opslag eller find dem, når du ruller|Favoritter · Synes godt om|Abonnementer|Værker · Bogmærker|Fanværker|Poster|stjerner|Slet billet|Ryd",
 "de":"Jahresrückblick|Gespeichert|Raster|Stapel|Fertig|Beste zuerst|Niedrigste zuerst|Älteste zuerst|Original-Link|Kurzbeschreibung|Weiter stöbern|Sichern und wiederherstellen|Sammlung exportieren|Aus Datei wiederherstellen|Cover prüfen|Darstellung|like.js wählen, ohne Anmeldung|Beiträge auswählen oder beim Scrollen erkennen|Favoriten · Likes|Abos|Werke · Lesezeichen|Fanwerke|Einträge|Sterne|Ticket löschen|Zurücksetzen",
 "el":"Ανασκόπηση έτους|Αποθηκεύτηκε|Πλέγμα|Στοίβα|Τέλος|Υψηλότερη βαθμολογία|Χαμηλότερη βαθμολογία|Παλαιότερα πρώτα|Αρχικός σύνδεσμος|Σύνοψη|Συνέχεια περιήγησης|Αντίγραφα και επαναφορά|Εξαγωγή συλλογής|Επαναφορά από αρχείο|Έλεγχος εξωφύλλων|Εμφάνιση|Επιλέξτε like.js χωρίς σύνδεση|Επιλέξτε αναρτήσεις ή εντοπίστε τις με κύλιση|Αγαπημένα · Μου αρέσει|Συνδρομές|Έργα · Σελιδοδείκτες|Έργα θαυμαστών|Στοιχεία|★|Διαγραφή εισιτηρίου|Εκκαθάριση",
 "es":"Resumen anual|Guardado|Cuadrícula|Pila|Listo|Mayor puntuación|Menor puntuación|Más antiguos|Enlace original|Resumen|Seguir explorando|Copia y restauración|Exportar colección|Restaurar desde archivo|Revisar portadas|Apariencia|Elige like.js sin iniciar sesión|Elige publicaciones o detecta al desplazarte|Favoritos · Me gusta|Suscripciones|Obras · Marcadores|Creaciones|Elementos|estrellas|Eliminar entrada|Borrar",
 "fa":"مرور سال|ذخیره شد|شبکه|دسته|پایان|بالاترین امتیاز|پایین‌ترین امتیاز|قدیمی‌ترین|پیوند نوشته|خلاصه|ادامه مرور|پشتیبان‌گیری و بازیابی|خروجی مجموعه|بازیابی از پرونده|بررسی جلدها|ظاهر|انتخاب like.js بدون ورود|انتخاب نوشته یا شناسایی هنگام پیمایش|برگزیده‌ها · پسندها|اشتراک‌ها|آثار · نشانک‌ها|آثار هواداران|موارد|★|حذف بلیت|پاک کردن",
 "fi":"Vuosikatsaus|Tallennettu|Ruudukko|Pino|Valmis|Parhaat ensin|Heikoimmat ensin|Vanhimmat ensin|Alkuperäinen linkki|Tiivistelmä|Jatka selaamista|Varmuuskopiointi ja palautus|Vie kokoelma|Palauta tiedostosta|Tarkista kannet|Ulkoasu|Valitse like.js kirjautumatta|Valitse julkaisut tai tunnista vierittäessä|Suosikit · Tykkäykset|Tilaukset|Teokset · Kirjanmerkit|Faniteokset|Kohteet|★|Poista lippu|Tyhjennä",
 "fil":"Balik-tanaw sa taon|Nai-save|Grid|Patong|Tapos na|Pinakamataas na marka|Pinakamababang marka|Pinakaluma|Link ng post|Buod|Ituloy ang pag-browse|Backup at pagpapanumbalik|I-export ang koleksiyon|Ibalik mula sa file|Suriin ang mga pabalat|Hitsura|Piliin ang like.js nang walang login|Pumili ng post o tukuyin habang nag-scroll|Paborito · Mga like|Mga subscription|Mga akda · Bookmark|Mga likhang fan|Mga item|★|Burahin ang tiket|I-clear",
 "fr":"Bilan annuel|Enregistré|Grille|Pile|Terminer|Mieux notés|Moins bien notés|Plus anciens|Lien d’origine|Résumé|Continuer à explorer|Sauvegarde et restauration|Exporter la collection|Restaurer depuis un fichier|Vérifier les couvertures|Apparence|Choisir like.js sans se connecter|Choisir des posts ou les détecter en défilant|Favoris · J’aime|Abonnements|Œuvres · Signets|Créations|Éléments|étoiles|Supprimer le billet|Effacer",
 "ga":"Súil siar ar an mbliain|Sábháilte|Greille|Cruach|Déanta|Rátáil is airde|Rátáil is ísle|Is sine ar dtús|Nasc bunaidh|Achoimre|Lean den bhrabhsáil|Cúltaca agus athchóiriú|Easpórtáil bailiúchán|Athchóirigh ó chomhad|Seiceáil clúdaigh|Cuma|Roghnaigh like.js gan logáil isteach|Roghnaigh postálacha nó aimsigh le scrollú|Ceanáin · Is maith liom|Síntiúis|Saothair · Leabharmharcanna|Saothair lucht leanúna|Míreanna|★|Scrios ticéad|Glan",
 "gl":"Resumo anual|Gardado|Grade|Pila|Feito|Mellor puntuación|Peor puntuación|Máis antigos|Ligazón orixinal|Resumo|Seguir explorando|Copia e restauración|Exportar colección|Restaurar desde ficheiro|Revisar portadas|Aparencia|Escolle like.js sen iniciar sesión|Escolle publicacións ou detéctaas ao desprazarte|Favoritos · Gústame|Subscricións|Obras · Marcadores|Creacións de fans|Elementos|estrelas|Eliminar entrada|Borrar",
 "he":"סיכום השנה|נשמר|רשת|ערימה|סיום|הדירוג הגבוה ביותר|הדירוג הנמוך ביותר|הישנים תחילה|קישור לפוסט|תקציר|המשך גלישה|גיבוי ושחזור|ייצוא האוסף|שחזור מקובץ|בדיקת כריכות|מראה|בחירת like.js ללא התחברות|בחירת פוסטים או זיהוי בגלילה|מועדפים · לייקים|מינויים|יצירות · סימניות|יצירות מעריצים|פריטים|★|מחיקת כרטיס|ניקוי",
 "hi":"वर्ष की झलक|सहेजा गया|ग्रिड|ढेर|हो गया|सबसे अधिक रेटिंग|सबसे कम रेटिंग|सबसे पुराने|मूल पोस्ट का लिंक|सारांश|ब्राउज़ करते रहें|बैकअप और बहाली|संग्रह निर्यात करें|फ़ाइल से बहाल करें|कवर जाँचें|रूप|बिना लॉगिन के like.js चुनें|पोस्ट चुनें या स्क्रॉल करते समय पहचानें|पसंदीदा · लाइक|सदस्यताएँ|कृतियाँ · बुकमार्क|प्रशंसक रचनाएँ|प्रविष्टियाँ|★|टिकट हटाएँ|साफ़ करें",
 "hu":"Éves összefoglaló|Mentve|Rács|Pakli|Kész|Legjobb értékelés|Legrosszabb értékelés|Legrégebbi elöl|Eredeti hivatkozás|Összefoglaló|Böngészés folytatása|Biztonsági mentés és visszaállítás|Gyűjtemény exportálása|Visszaállítás fájlból|Borítók ellenőrzése|Megjelenés|Válaszd a like.js fájlt belépés nélkül|Válassz bejegyzéseket vagy keresd őket görgetéssel|Kedvencek · Kedvelések|Feliratkozások|Művek · Könyvjelzők|Rajongói művek|Elemek|csillag|Jegy törlése|Alaphelyzet",
 "id":"Kilas balik tahunan|Tersimpan|Kisi|Tumpukan|Selesai|Nilai tertinggi|Nilai terendah|Terlama|Tautan asli|Ringkasan|Lanjut jelajahi|Cadangan dan pemulihan|Ekspor koleksi|Pulihkan dari berkas|Periksa sampul|Tampilan|Pilih like.js tanpa masuk|Pilih pos atau deteksi saat menggulir|Favorit · Suka|Langganan|Karya · Markah|Karya penggemar|Entri|bintang|Hapus tiket|Reset",
 "it":"Riepilogo annuale|Salvato|Griglia|Pila|Fine|Voto più alto|Voto più basso|Meno recenti|Link originale|Sintesi|Continua a sfogliare|Backup e ripristino|Esporta raccolta|Ripristina da file|Verifica copertine|Aspetto|Scegli like.js senza accedere|Scegli i post o rilevali scorrendo|Preferiti · Mi piace|Iscrizioni|Opere · Segnalibri|Opere dei fan|Elementi|stelle|Elimina biglietto|Azzera",
 "ka":"წლის მიმოხილვა|შენახულია|ბადე|დასტა|დასრულება|უმაღლესი შეფასება|დაბალი შეფასება|ჯერ ძველი|პოსტის ბმული|შეჯამება|დათვალიერების გაგრძელება|ასლი და აღდგენა|კოლექციის ექსპორტი|ფაილიდან აღდგენა|ყდების შემოწმება|იერსახე|აირჩიეთ like.js შესვლის გარეშე|აირჩიეთ პოსტები ან ამოიცანით გადახვევისას|რჩეულები · მოწონებები|გამოწერები|ნამუშევრები · სანიშნეები|ფანების ნამუშევრები|ჩანაწერები|★|ბილეთის წაშლა|გასუფთავება",
 "kab":"Agzul n useggas|Yettwasekles|Takarist|Asekkil|Fak|Afmiḍ afellay|Afmiḍ adday|Iqbuṛen d imezwura|Aseɣwen aneṣli|Agzul|Kemmel asnirem|Aḥraz d tririt|Sifeḍ tagrumma|Err-d seg ufaylu|Senqed tigeṭṭumin|Timeẓri|Fren like.js war tuqqna|Fren tizṛigin neɣ af-itent deg udrurem|Ismenyifen · Iḥemmlen|Ijerriden|Imahilen · Ticraḍ|Imahilen n yimɛezziben|Iferdisen|★|Kkes atiki|Sfeḍ",
 "km":"សង្ខេបប្រចាំឆ្នាំ|បានរក្សាទុក|ក្រឡា|ជង់|រួចរាល់|ពិន្ទុខ្ពស់បំផុត|ពិន្ទុទាបបំផុត|ចាស់មុន|តំណដើម|សង្ខេប|បន្តមើល|បម្រុងទុក និងស្ដារ|នាំចេញបណ្ដុំ|ស្ដារពីឯកសារ|ពិនិត្យគម្រប|រូបរាង|ជ្រើស like.js ដោយមិនចាំបាច់ចូល|ជ្រើសប្រកាស ឬស្គាល់ពេលរំកិល|ចំណូលចិត្ត · ចូលចិត្ត|ការជាវ|ស្នាដៃ · ចំណាំ|ស្នាដៃអ្នកគាំទ្រ|ធាតុ|★|លុបសំបុត្រ|សម្អាត",
 "lv":"Gada pārskats|Saglabāts|Režģis|Kaudze|Gatavs|Augstākais vērtējums|Zemākais vērtējums|Vecākie vispirms|Sākotnējā saite|Kopsavilkums|Turpināt pārlūkot|Dublēšana un atjaunošana|Eksportēt kolekciju|Atjaunot no faila|Pārbaudīt vākus|Izskats|Izvēlies like.js bez pieteikšanās|Atlasi ierakstus vai atpazīsti ritinot|Izlase · Patīk|Abonementi|Darbi · Grāmatzīmes|Fanu darbi|Ieraksti|★|Dzēst biļeti|Notīrīt",
 "ms":"Sorotan tahunan|Disimpan|Grid|Tindanan|Selesai|Skor tertinggi|Skor terendah|Paling lama|Pautan asal|Ringkasan|Teruskan melayari|Sandaran dan pemulihan|Eksport koleksi|Pulihkan daripada fail|Semak kulit|Rupa|Pilih like.js tanpa log masuk|Pilih siaran atau kesan semasa menatal|Kegemaran · Suka|Langganan|Karya · Penanda buku|Karya peminat|Item|bintang|Padam tiket|Kosongkan",
 "ne":"वर्षको समीक्षा|सुरक्षित|ग्रिड|थुप्रो|सकियो|उच्च मूल्याङ्कन|न्यून मूल्याङ्कन|पुराना पहिले|मूल पोस्टको लिङ्क|सारांश|हेर्न जारी राख्नुहोस्|ब्याकअप र पुनर्स्थापना|सङ्ग्रह निर्यात|फाइलबाट पुनर्स्थापना|आवरण जाँच|रूप|लगइन नगरी like.js छान्नुहोस्|पोस्ट छान्नुहोस् वा स्क्रोल गर्दा पहिचान गर्नुहोस्|मनपर्ने · लाइक|सदस्यता|कृति · बुकमार्क|प्रशंसकका रचना|वस्तुहरू|★|टिकट हटाउनुहोस्|सफा गर्नुहोस्",
 "nl":"Jaaroverzicht|Bewaard|Raster|Stapel|Klaar|Hoogste score|Laagste score|Oudste eerst|Originele link|Samenvatting|Verder bladeren|Back-up en herstel|Collectie exporteren|Herstellen uit bestand|Omslagen controleren|Weergave|Kies like.js zonder in te loggen|Kies berichten of herken ze tijdens het scrollen|Favorieten · Likes|Abonnementen|Werken · Bladwijzers|Fanwerken|Items|sterren|Ticket verwijderen|Wissen",
 "no":"Årsoversikt|Lagret|Rutenett|Bunke|Ferdig|Høyest vurdering|Lavest vurdering|Eldste først|Opprinnelig lenke|Sammendrag|Bla videre|Sikkerhetskopi og gjenoppretting|Eksporter samling|Gjenopprett fra fil|Sjekk omslag|Utseende|Velg like.js uten innlogging|Velg innlegg eller finn dem mens du ruller|Favoritter · Likerklikk|Abonnementer|Verk · Bokmerker|Fanverk|Oppføringer|stjerner|Slett billett|Tøm",
 "pl":"Podsumowanie roku|Zapisano|Siatka|Stos|Gotowe|Najwyższe oceny|Najniższe oceny|Najstarsze|Link do wpisu|Streszczenie|Przeglądaj dalej|Kopie i przywracanie|Eksportuj kolekcję|Przywróć z pliku|Sprawdź okładki|Wygląd|Wybierz like.js bez logowania|Wybierz wpisy lub wykrywaj przy przewijaniu|Ulubione · Polubienia|Subskrypcje|Dzieła · Zakładki|Prace fanów|Wpisy|★|Usuń bilet|Wyczyść",
 "pt":"Resumo anual|Guardado|Grelha|Pilha|Concluir|Melhor avaliação|Pior avaliação|Mais antigos|Ligação original|Resumo|Continuar a explorar|Cópia de segurança e restauro|Exportar coleção|Restaurar de ficheiro|Verificar capas|Aspeto|Escolha like.js sem iniciar sessão|Escolha publicações ou detete ao deslocar|Favoritos · Gostos|Subscrições|Obras · Marcadores|Obras de fãs|Itens|estrelas|Eliminar bilhete|Limpar",
 "pt-BR":"Resumo do ano|Salvo|Grade|Pilha|Concluir|Maior nota|Menor nota|Mais antigos|Link original|Resumo|Continuar navegando|Backup e restauração|Exportar coleção|Restaurar de arquivo|Verificar capas|Aparência|Escolha like.js sem fazer login|Escolha posts ou detecte ao rolar|Favoritos · Curtidas|Assinaturas|Obras · Favoritos|Obras de fãs|Itens|estrelas|Excluir ingresso|Limpar",
 "ro":"Retrospectiva anului|Salvat|Grilă|Stivă|Gata|Cel mai mare scor|Cel mai mic scor|Cele mai vechi|Link original|Rezumat|Continuă navigarea|Copie și restaurare|Exportă colecția|Restaurează din fișier|Verifică coperțile|Aspect|Alege like.js fără autentificare|Alege postări sau detectează la derulare|Favorite · Aprecieri|Abonamente|Opere · Marcaje|Creații ale fanilor|Articole|stele|Șterge biletul|Șterge",
 "ru":"Итоги года|Сохранено|Сетка|Стопка|Готово|Сначала лучшие|Низкие оценки|Сначала старые|Ссылка на пост|Описание|Продолжить просмотр|Копии и восстановление|Экспорт коллекции|Восстановить из файла|Проверить обложки|Оформление|Выберите like.js без входа|Выбор вручную или при прокрутке|Избранное · Лайки|Подписки|Работы · Закладки|Фанработы|Записи|★|Удалить билет|Сбросить",
 "sa":"वर्षसमीक्षा|सङ्गृहीतम्|जालम्|राशिः|समाप्तम्|उच्चतमाङ्काः|न्यूनतमाङ्काः|प्राचीनतमम्|मूलसम्पर्कः|सारांशः|अग्रे पश्यतु|प्रतिलिपिः पुनःस्थापनं च|सङ्ग्रहं निर्यातयतु|सञ्चिकातः पुनःस्थापयतु|आवरणानि परीक्षताम्|स्वरूपम्|प्रवेशं विना like.js चिनोतु|लेखान् चिनोतु अथवा चालनकाले अभिजानातु|प्रियाणि · रोचन्ते|सदस्यताः|कृतयः · चिह्नानि|प्रशंसककृतयः|अंशाः|★|पत्रं निष्कासयतु|शोधयतु",
 "si":"වසරේ සාරාංශය|සුරකින ලදී|ජාලය|ගොඩ|නිමි|ඉහළම ලකුණු|අඩුම ලකුණු|පැරණිම මුලින්|මුල් සබැඳිය|සාරාංශය|දිගටම බලන්න|උපස්ථ සහ ප්‍රතිසාධනය|එකතුව අපනයනය|ගොනුවෙන් ප්‍රතිසාධනය|කවර පරීක්ෂාව|පෙනුම|පිවිසීමකින් තොරව like.js තෝරන්න|පළ කිරීම් තෝරන්න හෝ අනුචලනයේදී හඳුනාගන්න|ප්‍රියතම · කැමැත්ත|දායකත්ව|නිර්මාණ · පිටු සලකුණු|රසික නිර්මාණ|අයිතම|★|ටිකට්පත මකන්න|හිස් කරන්න",
 "sk":"Prehľad roka|Uložené|Mriežka|Stoh|Hotovo|Najvyššie hodnotenie|Najnižšie hodnotenie|Najstaršie|Pôvodný odkaz|Zhrnutie|Pokračovať v prehliadaní|Záloha a obnova|Exportovať zbierku|Obnoviť zo súboru|Overiť obálky|Vzhľad|Vyberte like.js bez prihlásenia|Vyberte príspevky alebo ich rozpoznajte pri posúvaní|Obľúbené · Páči sa mi|Odbery|Diela · Záložky|Diela fanúšikov|Položky|★|Odstrániť lístok|Vymazať",
 "sq":"Viti në shqyrtim|U ruajt|Rrjetë|Pirg|Mbaro|Vlerësimi më i lartë|Vlerësimi më i ulët|Më të vjetrat|Lidhja origjinale|Përmbledhje|Vazhdo shfletimin|Kopje rezervë dhe rikthim|Eksporto koleksionin|Rikthe nga skedari|Kontrollo kopertinat|Pamja|Zgjidh like.js pa hyrë|Zgjidh postime ose zbuloji gjatë lëvizjes|Të preferuarat · Pëlqimet|Abonimet|Vepra · Faqeshënues|Krijime të fansave|Artikuj|yje|Fshi biletën|Pastro",
 "sr":"Преглед године|Сачувано|Мрежа|Шпил|Готово|Највише оцене|Најниже оцене|Најстарије|Веза до објаве|Сажетак|Настави преглед|Резервне копије и враћање|Извези збирку|Врати из датотеке|Провери корице|Изглед|Изаберите like.js без пријаве|Бирајте објаве или их откријте при померању|Омиљено · Свиђања|Претплате|Дела · Обележивачи|Радови обожавалаца|Ставке|★|Обриши карту|Очисти",
 "sv":"Årsöversikt|Sparad|Rutnät|Trave|Klar|Högst betyg|Lägst betyg|Äldst först|Originallänk|Sammanfattning|Fortsätt bläddra|Säkerhetskopiering och återställning|Exportera samling|Återställ från fil|Kontrollera omslag|Utseende|Välj like.js utan inloggning|Välj inlägg eller hitta dem när du rullar|Favoriter · Gilla|Prenumerationer|Verk · Bokmärken|Fanverk|Poster|stjärnor|Ta bort biljett|Rensa",
 "ta":"ஆண்டுக் கண்ணோட்டம்|சேமித்தது|கட்டம்|அடுக்கு|முடிந்தது|அதிக மதிப்பீடு|குறைந்த மதிப்பீடு|பழையவை முதலில்|மூலப் பதிவு இணைப்பு|சுருக்கம்|தொடர்ந்து உலாவு|காப்பு மற்றும் மீட்டமைப்பு|தொகுப்பை ஏற்றுமதி செய்|கோப்பிலிருந்து மீட்டமை|அட்டைகளைச் சரிபார்|தோற்றம்|உள்நுழையாமல் like.js தேர்வு செய்|பதிவுகளைத் தேர்ந்தெடு அல்லது உருட்டும்போது கண்டறி|பிடித்தவை · விருப்பங்கள்|சந்தாக்கள்|படைப்புகள் · புக்மார்க்குகள்|ரசிகர் படைப்புகள்|உருப்படிகள்|★|சீட்டை நீக்கு|அழி",
 "th":"สรุปประจำปี|บันทึกแล้ว|ตาราง|ซ้อนกัน|เสร็จ|คะแนนสูงสุด|คะแนนต่ำสุด|เก่าสุดก่อน|ลิงก์ต้นฉบับ|เรื่องย่อ|ดูต่อ|สำรองและกู้คืน|ส่งออกคอลเลกชัน|กู้คืนจากไฟล์|ตรวจสอบปก|รูปลักษณ์|เลือก like.js โดยไม่ต้องเข้าสู่ระบบ|เลือกโพสต์หรือตรวจจับขณะเลื่อน|รายการโปรด · ถูกใจ|การติดตาม|ผลงาน · บุ๊กมาร์ก|ผลงานแฟนคลับ|รายการ|ดาว|ลบตั๋ว|ล้าง",
 "tr":"Yıl özeti|Kaydedildi|Izgara|Yığın|Bitti|En yüksek puan|En düşük puan|En eski|Gönderi bağlantısı|Özet|Gezinmeye devam et|Yedekleme ve geri yükleme|Koleksiyonu dışa aktar|Dosyadan geri yükle|Kapakları kontrol et|Görünüm|Giriş yapmadan like.js seçin|Gönderileri seçin veya kaydırırken algılayın|Favoriler · Beğeniler|Abonelikler|Eserler · Yer imleri|Hayran eserleri|Öğeler|yıldız|Bileti sil|Temizle",
 "uk":"Підсумки року|Збережено|Сітка|Стос|Готово|Найвищі оцінки|Найнижчі оцінки|Спочатку старі|Посилання на допис|Опис|Продовжити перегляд|Копії та відновлення|Експортувати колекцію|Відновити з файлу|Перевірити обкладинки|Оформлення|Виберіть like.js без входу|Вибір вручну або під час прокручування|Обране · Уподобання|Підписки|Твори · Закладки|Фанроботи|Записи|★|Видалити квиток|Очистити",
 "ur":"سال کا جائزہ|محفوظ|جال|تہہ دار|مکمل|سب سے زیادہ درجہ|سب سے کم درجہ|پرانے پہلے|اصل پوسٹ کا لنک|خلاصہ|دیکھتے رہیں|بیک اپ اور بحالی|مجموعہ برآمد کریں|فائل سے بحال کریں|سرورق جانچیں|ظاہری شکل|لاگ ان کے بغیر like.js چنیں|پوسٹ چنیں یا اسکرول کرتے ہوئے شناخت کریں|پسندیدہ · لائکس|رکنیتیں|تخلیقات · بُک مارکس|مداحوں کی تخلیقات|اندراجات|★|ٹکٹ حذف کریں|صاف کریں",
 "uz":"Yil yakuni|Saqlandi|Katak|Ustma-ust|Tayyor|Eng yuqori baho|Eng past baho|Eng eski|Asl havola|Qisqacha mazmun|Ko‘rishni davom ettirish|Zaxiralash va tiklash|To‘plamni eksport qilish|Fayldan tiklash|Muqovalarni tekshirish|Ko‘rinish|Kirmasdan like.js ni tanlang|Postlarni tanlang yoki aylantirganda aniqlang|Sevimlilar · Yoqtirishlar|Obunalar|Asarlar · Xatcho‘plar|Muxlislar ijodi|Yozuvlar|yulduz|Chiptani o‘chirish|Tozalash",
 "vi":"Nhìn lại năm|Đã lưu|Lưới|Xếp chồng|Xong|Điểm cao nhất|Điểm thấp nhất|Cũ nhất|Liên kết gốc|Tóm tắt|Tiếp tục duyệt|Sao lưu và khôi phục|Xuất bộ sưu tập|Khôi phục từ tệp|Kiểm tra ảnh bìa|Giao diện|Chọn like.js mà không cần đăng nhập|Chọn bài hoặc nhận diện khi cuộn|Yêu thích · Lượt thích|Đăng ký|Tác phẩm · Dấu trang|Tác phẩm của fan|Mục|sao|Xóa vé|Xóa"
}
for(const [code,row] of Object.entries(xsActionRows)){
 const dict=xsStrings[code],labels=row.split('|')
 Object.assign(dict,Object.fromEntries(xsActionKeys.map((key,i)=>[key,labels[i]])))
 dict['星 ·']=dict['星']+' ·'
 dict['部原作']=dict['原作']
 dict['打开我的收藏']=dict['我的收藏']
 dict['添加收藏']=dict['添加二创']
 dict['导入 X 喜欢（归档或内嵌浏览）']=dict['导入喜欢']+' · X'
 dict['＋ 添加收藏']='＋ '+dict['添加二创']
 dict['按二创作者筛选']=dict['作者']
 dict['管理二创']=dict['管理']
}
Object.assign(xsStrings['zh-TW'],{'备份与恢复':'備份與還原','导出完整收藏':'匯出完整收藏','从文件恢复':'從檔案還原','检测缺图':'檢查遺失圖片','背景风格':'背景樣式','手选帖子，或滚动浏览并识别':'手動選取貼文，或捲動瀏覽並辨識'})
Object.assign(xsStrings.ja,{'备份与恢复':'バックアップと復元','导出完整收藏':'コレクションを書き出す','从文件恢复':'ファイルから復元','检测缺图':'画像の欠落を確認','背景风格':'背景スタイル'})
Object.assign(xsStrings.ko,{'备份与恢复':'백업 및 복원','导出完整收藏':'컬렉션 내보내기','从文件恢复':'파일에서 복원','检测缺图':'누락된 이미지 확인','背景风格':'배경 스타일'})
for(const code of ['ja','ko'])xsLanguageNames[code]+=' · + English'
for(const [code,dict] of Object.entries(xsStrings))if(code!=='zh-TW')dict['心上生花']='Bloomemento'

Object.assign(xsStrings.en,{
 '勾选短喵后，仅本次按片名和英文名搜索，不发送别名和 CP 标签。':'ShortMew uses only the title and English title for this work. It never receives aliases or pairing tags.',
 '感谢短喵授权个人搜索与批量补齐封面，也感谢 TVmaze、Bangumi 和 TMDB 提供作品资料。封面版权归原权利人所有。':'Thanks to ShortMew for allowing personal cover searches and batch lookups, and to TVmaze, Bangumi and TMDB for their catalogs. Cover rights remain with their respective owners.',
 '仅本次查询缺图影视的片名，未匹配时再查英文名。封面仅供个人收藏。':'For this batch, ShortMew searches by title, then by English title if needed. Covers are for personal use.',
 '短喵还有更多结果，请手选或单独搜索。':'More ShortMew results available. Pick a cover or search this title separately.',
 '已停止。':'Stopped.',
 '未能核验图床封面，已保存在本机。':'Could not verify the remote cover. Saved locally.',
 '封面保存与 PicGo':'Cover storage and PicGo',
 '保存后将通过 PicGo 上传':'Upload via PicGo on save',
 '新图将通过 PicGo 上传，选二创封面不会重复上传':'New images upload through PicGo. Existing covers are reused.',
 '本机 / PicGo 图床':'Local / PicGo',
 '图片域名（不含协议和路径）':'Image hostname only',
 '请先核对 PicGo 的当前图床。上传后才能验证域名，公开图片可能被他人看到。':'Check the destination in PicGo first. The hostname can only be verified after upload. Others may see public images.',
 '支持腾讯云 COS、阿里云 OSS、又拍云、七牛、R2、GitHub Raw 和 Imgur 的指定域名。':'Selected hosts on Tencent COS, Alibaba OSS, UpYun, Qiniu, R2, GitHub Raw and Imgur.',
 '确认以上域名和端口，允许本次上传，并在本机记住该域名用于读图。':'Confirm host and port for this session and remember this host locally for viewing images.',
 '张至当前图床':'images to the current host',
 '请先勾选确认图片域名和端口。':'Confirm the image hostname and port first.',
 '请检查图床域名是否受支持，以及端口是否正确。':'Check the supported image hostname and port.',
 '允许本机联网读图 ·':'Allow loading images from'
})
Object.assign(xsStrings['zh-TW'],{'封面保存与 PicGo':'封面儲存與 PicGo','本机 / PicGo 图床':'本機 / PicGo 圖床','图片域名（不含协议和路径）':'圖片網域（不含通訊協定和路徑）'})
Object.assign(xsStrings['zh-TW'],{
 '勾选短喵后，仅本次按片名和英文名搜索，不发送别名和 CP 标签。':'勾選短喵後，僅本次按片名和英文名搜尋，不傳送別名和 CP 標籤。',
 '感谢短喵授权个人搜索与批量补齐封面，也感谢 TVmaze、Bangumi 和 TMDB 提供作品资料。封面版权归原权利人所有。':'感謝短喵授權個人搜尋與批次補齊封面，也感謝 TVmaze、Bangumi 和 TMDB 提供作品資料。封面版權歸原權利人所有。',
 '仅本次查询缺图影视的片名，未匹配时再查英文名。封面仅供个人收藏。':'僅本次查詢缺圖影視的片名，未匹配時再查英文名。封面僅供個人收藏。',
 '短喵还有更多结果，请手选或单独搜索。':'短喵還有更多結果，請手選或單獨搜尋。'
})

Object.assign(xsStrings.en,{'请填写不含 #、@ 或网址的片名，最多 120 个字符。':'Enter a title of up to 120 characters without #, @ or web links.','旧链接验证失败时重新上传，可能产生重复图片和费用。':'Retry uploads for failed links. This may create duplicates and incur charges.'})

// Reuse existing language packs for renamed interface labels. Stored titles never go through this map.
const xsRenamedLabels={
 "》 · 衍生作品推荐": "》 · 二创推荐",
 "衍生作品推荐": "二创推荐",
 "件衍生作品": "篇二创",
 "请先选择要分享的衍生作品。": "请先选择要分享的二创。",
 "创作者": "二创作者",
 "作品标题": "二创标题",
 "作品封面": "二创封面",
 "上一张衍生作品": "上一张二创",
 "下一张衍生作品": "下一张二创",
 "添加作品": "添加二创",
 "衍生作品平台": "二创平台",
 "一句话概括这件衍生作品": "一句话概括这篇二创",
 "衍生作品": "我的同人收藏",
 "输入作品标题": "输入二创标题",
 "衍生作品分类": "二创分类",
 "作品名或作品标题": "作品名或二创标题",
 "件衍生作品（含最近删除）": "篇二创（含最近删除）",
 "选择作品封面": "选择二创封面",
 "暂无可用的独立作品封面。可先上传图片，或从其他原作选择。": "暂无可用的独立二创封面。可先上传图片，或从其他原作选择。",
 "查看全部原作的衍生作品": "查看全部原作的二创",
 "选作品封面": "选二创封面",
 "与创作者分开": "与二创作者分开",
 "新图将通过 PicGo 上传，选作品封面不会重复上传": "新图将通过 PicGo 上传，选二创封面不会重复上传",
 "保留所有衍生作品，只移除这个系列文件夹。": "保留所有二创，只移除这个系列文件夹。",
 "所选衍生作品移入系列": "所选二创移入系列",
 "衍生作品仍会留在原作里。": "二创仍会留在原作里。",
 "全部衍生作品": "全部二创",
 "衍生作品排序": "二创排序",
 "》移除所选衍生作品，保留原作和原帖。": "》移除所选二创，保留原作和原帖。",
 "件衍生作品。": "篇二创。",
 "搜作者、原作或衍生作品": "搜作者、原作或二创",
 "添加作品后，署名会出现在这里。": "添加二创后，署名会出现在这里。",
 "我的衍生作品点评": "我的二创点评",
 "写下衍生作品点评…": "写下二创点评…",
 "写衍生作品点评": "写二创点评",
 "衍生作品评分": "二创评分",
 "搜作者、衍生作品或点评": "搜作者、二创或点评",
 "按创作者筛选": "按二创作者筛选",
 "按衍生作品平台筛选": "按二创平台筛选",
 "管理衍生作品": "管理二创",
 "删除衍生作品": "删除二创",
 "衍生作品排列": "二创排列",
 "＋ 添加作品": "＋ 添加收藏",
 "已更新衍生作品分类": "已更新二创分类",
 "查看衍生作品": "查看二创",
 "没找到匹配的衍生作品": "没找到匹配的二创",
 "这个分组中没有匹配的衍生作品": "这个分组中没有匹配的二创",
 "还没有收藏衍生作品": "还没有收藏二创"
}
for(const dict of Object.values(xsStrings)){
 for(const [next,old] of Object.entries(xsRenamedLabels))if(dict[old]&&!dict[next])dict[next]=dict[old]
}
for(const code of ['en','en-GB'])if(xsStrings[code])Object.assign(xsStrings[code],{'添加作品':'Add to collection','＋ 添加作品':'＋ Add to collection','衍生作品':'Fanworks','创作者':'Creators','件衍生作品':'fanworks'})


Object.assign(xsStrings.en,{
 "名称、类型或链接将发送到所选来源，包括 Bangumi。开启自动搜索后，输入停顿时也会查询。": "Titles, media types or links go to selected sources including Bangumi. Auto-search sends a query after a pause.",
 "原作创作者": "Original creator",
 "所属团队 / 机构": "Team / organization",
 "版本或补充信息": "Edition or details",
 "选填": "Optional",
 "存放位置或访问方式": "Location or access details",
 "片名": "Film or series title",
 "季数或版本": "Season or edition",
 "如 第二季、导演剪辑版": "Season 2, director’s cut…",
 "视频平台、网盘或本地目录": "Stream, cloud drive or local folder",
 "书名": "Book title",
 "出版社 / 连载平台": "Publisher / serial platform",
 "卷册或版本": "Volume or edition",
 "如 第三卷、典藏版、ISBN": "Volume 3, collector’s edition, ISBN",
 "阅读平台、书架位置或电子书路径": "Reading app, shelf or ebook location",
 "漫画名": "Comic title",
 "原作 / 脚本": "Creator / writer",
 "作画": "Illustrator",
 "卷数或话数": "Volume or chapter",
 "如 单行本第 5 卷、第 42 话": "Vol. 5, chapter 42",
 "漫画平台、书架位置或本地目录": "Comics platform, shelf or folder",
 "动画名": "Animation title",
 "原作 / 原案": "Original story",
 "动画制作公司": "Animation studio",
 "季度或篇章": "Season or arc",
 "如 第二季、剧场版": "Season 2, theatrical release",
 "观看平台、网盘或本地目录": "Stream, cloud drive or local folder",
 "游戏名": "Game title",
 "开发商 / 制作团队": "Developer / team",
 "发行商": "Publisher",
 "游玩平台或版本": "Platform or edition",
 "如 PC、主机、移动端": "PC, console, mobile…",
 "游戏库、安装位置或存档目录": "Library, install or save folder",
 "剧名": "Drama title",
 "原著作者": "Original author",
 "制作组 / 出品方": "Production team / studio",
 "季数或集数": "Season or episode",
 "如 第一季、第十二集": "Season 1, episode 12",
 "收听平台、专辑或本地目录": "Listening app, album or local folder",
 "角色一": "Character 1",
 "角色二": "Character 2",
 "角色一的别名": "Character 1 aliases",
 "角色二的别名": "Character 2 aliases",
 "输入名称自动搜索": "Search as I type",
 "用 Bangumi 搜封面": "Search Bangumi",
 "请先选原作类型，或上传封面。": "Choose a medium or upload a cover.",
 "Bangumi 音乐条目可能混入原声带，请手选。": "Bangumi music may include soundtracks. Please choose manually.",
 "向 Bangumi 查询作品名、英文名和类型。": "Search Bangumi by title, English title and medium.",
 "原作名或两位角色同时命中可匹配。单个角色或主创仅提示候选。": "A title or two character names can match. One character or creator only suggests a title.",
 "这里填作品简称和 CP 名。英文名、主创和角色别名在「编辑原作」里填写。": "Add shorthand or pairing names here. Use Edit original for other names and credits.",
 "影视使用所选影视来源，小说、漫画、动画、游戏和广播剧向 Bangumi 查询名称与类型。仅补缺图。": "Only missing covers are shown. Film and TV use the sources above. Other supported types use Bangumi.",
 "自选作品海报": "Custom poster",
 "没有找到可用封面，可换关键词或上传图片。": "No covers found. Try another keyword or upload an image.",
 "跳过，请指定类型或上传封面。": "Skipped. Choose a medium or upload a cover.",
 "请填写作品名或英文名。": "Enter a title or English title."
})

for(const key of Object.keys(xsRenamedLabels)){
 const t=xsStrings['zh-TW'][key]
 if(t)xsStrings['zh-TW'][key]=t.replaceAll('二創作者','創作者').replaceAll('二創','衍生作品')
}
Object.assign(xsStrings['zh-TW'],{
 "名称、类型或链接将发送到所选来源，包括 Bangumi。开启自动搜索后，输入停顿时也会查询。": "名稱、類型或連結將傳送至所選來源，包括 Bangumi。開啟自動搜尋後，輸入停頓時也會查詢。",
 "原作创作者": "原作創作者",
 "所属团队 / 机构": "所屬團隊 / 機構",
 "版本或补充信息": "版本或補充資訊",
 "选填": "選填",
 "存放位置或访问方式": "存放位置或存取方式",
 "片名": "片名",
 "季数或版本": "季數或版本",
 "如 第二季、导演剪辑版": "如 第二季、導演剪輯版",
 "视频平台、网盘或本地目录": "影音平台、雲端硬碟或本機資料夾",
 "书名": "書名",
 "出版社 / 连载平台": "出版社 / 連載平台",
 "卷册或版本": "卷冊或版本",
 "如 第三卷、典藏版、ISBN": "如 第三卷、典藏版、ISBN",
 "阅读平台、书架位置或电子书路径": "閱讀平台、書架位置或電子書路徑",
 "漫画名": "漫畫名",
 "原作 / 脚本": "原作 / 腳本",
 "作画": "作畫",
 "卷数或话数": "卷數或話數",
 "如 单行本第 5 卷、第 42 话": "如 單行本第 5 卷、第 42 話",
 "漫画平台、书架位置或本地目录": "漫畫平台、書架位置或本機資料夾",
 "动画名": "動畫名",
 "原作 / 原案": "原作 / 原案",
 "动画制作公司": "動畫製作公司",
 "季度或篇章": "季度或篇章",
 "如 第二季、剧场版": "如 第二季、劇場版",
 "观看平台、网盘或本地目录": "觀看平台、雲端硬碟或本機資料夾",
 "游戏名": "遊戲名",
 "开发商 / 制作团队": "開發商 / 製作團隊",
 "发行商": "發行商",
 "游玩平台或版本": "遊玩平台或版本",
 "如 PC、主机、移动端": "如 PC、主機、行動裝置",
 "游戏库、安装位置或存档目录": "遊戲庫、安裝位置或存檔資料夾",
 "剧名": "劇名",
 "原著作者": "原著作者",
 "制作组 / 出品方": "製作組 / 出品方",
 "季数或集数": "季數或集數",
 "如 第一季、第十二集": "如 第一季、第十二集",
 "收听平台、专辑或本地目录": "收聽平台、專輯或本機資料夾",
 "角色一": "角色一",
 "角色二": "角色二",
 "角色一的别名": "角色一的別名",
 "角色二的别名": "角色二的別名",
 "输入名称自动搜索": "輸入名稱自動搜尋",
 "用 Bangumi 搜封面": "用 Bangumi 搜尋封面",
 "请先选原作类型，或上传封面。": "請先選原作類型，或上傳封面。",
 "Bangumi 音乐条目可能混入原声带，请手选。": "Bangumi 音樂條目可能混入原聲帶，請手動選擇。",
 "向 Bangumi 查询作品名、英文名和类型。": "向 Bangumi 查詢作品名、英文名和類型。",
 "原作名或两位角色同时命中可匹配。单个角色或主创仅提示候选。": "原作名或兩位角色同時命中可配對。單一角色或主創僅提示候選。",
 "这里填作品简称和 CP 名。英文名、主创和角色别名在「编辑原作」里填写。": "這裡填作品簡稱和 CP 名。英文名、主創和角色別名在「編輯原作」裡填寫。",
 "影视使用所选影视来源，小说、漫画、动画、游戏和广播剧向 Bangumi 查询名称与类型。仅补缺图。": "影視使用所選影視來源，小說、漫畫、動畫、遊戲和廣播劇向 Bangumi 查詢名稱與類型。僅補缺圖。",
 "自选作品海报": "自選作品海報",
 "没有找到可用封面，可换关键词或上传图片。": "沒有找到可用封面，可換關鍵字或上傳圖片。",
 "跳过，请指定类型或上传封面。": "略過，請指定類型或上傳封面。",
 "请填写作品名或英文名。": "請填寫作品名或英文名。",
 "按创作者筛选": "依創作者篩選",
 "添加作品后，署名会出现在这里。": "新增作品後，署名會出現在這裡。",
 "原作名": "原作名",
 "创作者": "創作者",
 "年度回顾": "年度回顧",
 "回顾年份": "回顧年份",
 "原作作者 / 出品公司": "原作作者 / 出品公司",
 "编剧": "編劇",
 "作者": "作者",
 "添加作品": "新增作品",
 "＋ 添加作品": "＋ 新增作品",
 "衍生作品": "衍生作品",
 "件衍生作品": "件衍生作品"
})

// Labels for X review, including the fallback when there is no thumbnail.
Object.assign(xsStrings.en,{
 '背景风格':'Background style','已复制':'Copied','》':'”','」':'”',
 '升级备份已保存，部分封面缺失。':'Pre-update backup saved. Some covers are missing.',
 '未完成升级前备份。已暂停写入，请检查存储目录或从设置恢复。':'Pre-update backup failed. Saving is paused. Check the storage folder or restore a backup from settings.',
 '双主角':'Character pair','原文含作品名或别名「':'Post mentions “','原文含两位角色名':'Both characters mentioned',
 '多部匹配，待确认':'Multiple matches','待确认':'Review match',
 '核对已收藏的':'Previously saved','篇 ·':'checked ·','篇与原归属一致':'with the same match',
 '只核对前 200 篇已收藏记录，不修改原归属。':'Only the first 200 saved posts are checked. Their assignments stay unchanged.',
 '一致':'Same match','也可能属于《':'Possible match “','保留原归属':'Keep existing assignment',
 '请先进入自己的喜欢页。':'Open your X Likes page first.','已离开喜欢页。':'You left the Likes page.',
 '未识别到喜欢列表。':'No Likes list found.','X 提示重试，已停止。请在 X 页面检查。':'X asked you to retry. Check the X page before resuming.',
 '已达到所选数量。':'Reached the selected number of likes.',
 '暂时没有新内容，可能已到底或加载较慢。':'No new posts yet. The page may be slow or you may have reached the end.',
 '网页加载中断，已停止。':'Stopped because the page stopped loading.','已暂停。':'Paused.'
})
Object.assign(xsStrings['zh-TW'],{
 '已复制':'已複製','》':'》','」':'」','双主角':'雙主角','原文含作品名或别名「':'原文含作品名或別名「','原文含两位角色名':'原文含兩位角色名',
 '多部匹配，待确认':'多部符合，待確認','待确认':'待確認',
 '核对已收藏的':'核對已收藏的','篇 ·':'篇 ·','篇与原归属一致':'篇與原歸屬一致',
 '只核对前 200 篇已收藏记录，不修改原归属。':'只核對前 200 篇已收藏記錄，不修改原歸屬。',
 '一致':'一致','也可能属于《':'也可能屬於《','保留原归属':'保留原歸屬',
 '请先进入自己的喜欢页。':'請先進入自己的喜歡頁。','已离开喜欢页。':'已離開喜歡頁。',
 '未识别到喜欢列表。':'未辨識到喜歡列表。','X 提示重试，已停止。请在 X 页面检查。':'X 提示重試，已停止。請在 X 頁面檢查。',
 '已达到所选数量。':'已達到所選數量。','暂时没有新内容，可能已到底或加载较慢。':'暫時沒有新內容，可能已到底或載入較慢。',
 '网页加载中断，已停止。':'網頁載入中斷，已停止。','已暂停。':'已暫停。'
})
