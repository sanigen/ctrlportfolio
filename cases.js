/* Detailed project narratives and process media. */
window.caseStudies = {
  horror: {
    index: 0, tools: 'Nuke',
    meta: {
      ko: {title:'거울 호러 시퀀스',role:'컴포지팅',time:'4일',intro:'좋아하는 공포영화를 모티브로 만든 짧은 호러 시퀀스입니다. 그린스크린 인물을 욕실 배경에 합성하고, 거울과 문손잡이의 반사로 인물이 예상치 못한 곳에 나타나도록 구성했습니다. 배경에는 실사 사진과 일부 ChatGPT AI로 수정한 이미지를 사용했습니다.',chapters:[
        ['커튼 너머의 공간','오싹함을 더하려고 샤워 커튼을 넣고 일부러 흐릿한 분위기를 만들었습니다. 욕실 바닥과 인물, 커튼을 조합한 뒤 「주온」을 떠올리게 하는 분위기의 BGM과 효과음을 직접 믹싱했습니다.'],
        ['거울 안팎의 인물','거울 안쪽에는 세로 형태의 인물 소스를, 거울 앞에는 별도로 촬영한 측면 소스를 사용했습니다. 두 인물이 같은 욕실에 있는 것처럼 위치와 색감을 맞췄습니다.'],
        ['문손잡이의 반사','문손잡이 장면용 인물을 금속의 둥근 반사면 안에 합성했습니다. 손잡이와 인물 소스, 색 보정 전의 합성 화면을 함께 보여줍니다.']]},
      en: {title:'Horror Mirror Sequence',role:'Compositing',time:'4 days',intro:'A short horror sequence inspired by films I enjoy. I composited green-screen footage into bathroom environments, using the mirror and door-handle reflection to reveal the figure in unexpected places. The backgrounds use photographs and some images modified with ChatGPT AI.',chapters:[
        ['Beyond the curtain','I added a shower curtain and deliberately softened the scene to make it unsettling. I combined the floor, performer, and curtain, then mixed the music and sound effects myself, drawing on the mood of Ju-on.'],
        ['Inside and outside the mirror','I used a vertically framed performer source inside the mirror and a separate side-view take in front of it. I adjusted placement and color so the two figures share the same bathroom.'],
        ['The door-handle reflection','I composited a separate performer shot into the rounded metal reflection. The handle source, performer source, and pre-grade composite are shown together.']]},
      ja: {title:'鏡のホラーシークエンス',role:'コンポジット',time:'4日',intro:'好きなホラー映画をモチーフにした短い作品です。グリーンバックの人物を浴室の背景に合成し、鏡やドアノブの反射を使って予期しない場所に人物が現れるよう構成しました。背景には実写写真と、一部ChatGPT AIで修正した画像を使用しました。',chapters:[
        ['カーテンの向こう','不気味さを強めるためシャワーカーテンを加え、意図的にぼんやりした雰囲気を作りました。床、人物、カーテンを合成し、『呪怨』を思わせる雰囲気のBGMと効果音も自分でミックスしました。'],
        ['鏡の内側と外側の人物','鏡の中には縦向きの人物素材を、鏡の前には別に撮影した側面の素材を使いました。同じ浴室にいるように位置と色味を調整しました。'],
        ['ドアノブの反射','このショット用の人物を、金属の丸い反射面に合成しました。ドアノブと人物の素材、最終色調整前の画面を並べています。']]}
    },
    media: [
      [['assets/horror-process-curtain-source.jpg','커튼 소스','Curtain source','カーテン素材'],['assets/horror-crawl.jpg','인물 원본','Performer source','人物素材'],['assets/horror-process-curtain.jpg','색 보정 전 합성','Composite before grade','色調整前']],
      [['assets/horror-process-front.jpg','거울용 세로 소스','Vertical source for mirror','鏡用の縦向き素材'],['assets/horror-process-side.jpg','거울 앞 측면 소스','Side-view source','側面の素材'],['assets/horror-process-mirror.jpg','최종 색 보정 전 합성','Composite before final grade','最終色調整前']],
      [['assets/horror-process-handle-source.jpg','문손잡이 소스','Door-handle source','ドアノブ素材'],['assets/horror-process-handle-performer.jpg','해당 장면의 인물','Performer source','人物素材'],['assets/horror-process-handle.jpg','중간 합성','Intermediate composite','合成途中']]
    ]
  },
  kaiju: {
    index: 1, tools:'Nuke · Photoshop',
    meta: {
      ko:{title:'안개 속 괴수',role:'매트페인팅 · 컴포지팅',time:'약 한 달',intro:'코즈믹 호러를 떠올리며 거대한 나무 괴수가 등장하는 장면을 만들었습니다. 괴수는 클링 2.0으로 제작했고, 배경은 실사 사진들을 분리해 새로 구성했습니다. 안개와 초점으로 괴수와 주변 공간의 거리감을 표현했습니다.',chapters:[
        ['배경을 공간으로 구성','사진에서 가져온 나무, 숲, 건물, 하늘과 전경의 풀을 분리해 배치했습니다. 3D 뷰에서는 요소들이 서로 다른 깊이에 놓인 구성을 볼 수 있습니다. 두 번째 영상은 괴수와 최종 포그·컬러링을 넣기 전 배경입니다.'],
        ['괴수의 형태 변화','초기 이미지에서 나무 형태의 괴수로 발전해 최종 장면에 배치하기까지의 과정입니다. 최초 컨셉과 괴수 디테일을 정한 뒤 움직임을 시험하고, 형태와 배경을 발전시켰습니다.'],
        ['움직임과 인공 뎁스','괴수를 배경에 합성한 화면과 별도로 만든 흑백 뎁스 자료를 나란히 보여줍니다. 인공 뎁스로 초점을 조정했습니다.'],
        ['안개와 최종 합성','전경·중경·배경 사이에 안개를 더해 요소 간의 거리를 만들고 괴수의 크기를 강조했습니다. 완성 영상은 상단에서, 단계별 변화는 아래 브레이크다운에서 볼 수 있습니다.']]},
      en:{title:'Kaiju in the Mist',role:'Matte Painting · Compositing',time:'About one month',intro:'I built a scene around a giant tree creature inspired by cosmic horror. The creature was created with Kling 2.0; I assembled a new environment from separate photographic elements. Fog and focus establish the distance between the creature and its surroundings.',chapters:[
        ['Building the environment','I separated and placed trees, forest, buildings, sky, and foreground grass from photographs. The 3D view shows the elements at different depths. The second clip shows the background before the creature, final fog, and color treatment.'],
        ['Creature development','After the initial concept and creature details, I tested its movement, then developed its form and environment.'],
        ['Movement and artificial depth','The scene composite before depth treatment and the separate grayscale depth pass appear side by side. I used the pass to adjust focus.'],
        ['Fog and final composite','I layered fog among the foreground, middle ground, and background to establish distance and emphasize the creature’s scale. The final film is above and the breakdown is below.']]},
      ja:{title:'霧の中の怪獣',role:'マットペイント・コンポジット',time:'約1か月',intro:'コズミックホラーをイメージし、巨大な木の怪獣が現れるシーンを制作しました。怪獣はKling 2.0で制作し、背景は実写写真の素材を分けて組み立てました。霧とピントで周囲との距離感を表現しました。',chapters:[
        ['背景を空間として組み立てる','写真から木、森、建物、空、前景の草を分けて配置しました。3Dビューでは異なる奥行きに置いた構成が見られます。2本目は怪獣と最終的な霧・色調整を加える前の背景です。'],
        ['怪獣の形の変化','初期イメージから木の怪獣へ形を発展させ、シーンに配置するまでの過程です。最初のコンセプトと怪獣のディテールを決め、動きを試した後、形と背景を発展させました。'],
        ['動きと人工デプス','グリーンバックの怪獣を合成し、別に作った白黒のデプス素材でピントを調整しました。デプス処理前の合成画面と白黒のデプス素材を並べています。'],
        ['霧と最終合成','前景・中景・背景の間に霧を加え、距離と怪獣のスケールを表現しました。完成映像は上、ブレイクダウンは下で見られます。']]}
    },
    media:[
      [['assets/kaiju-3d-trimmed.mp4','Nuke의 공간 구성','Nuke 3D arrangement','Nukeの空間構成'],['assets/kaiju-background.mp4','괴수 합성 전 배경','Environment before creature','怪獣合成前の背景']],
      [['assets/kaiju-concept-01.jpg','최초 컨셉','Initial concept','最初のコンセプト'],['assets/kaiju-concept-04.jpg','괴수 디테일','Creature detail','怪獣のディテール'],['assets/kaiju-green.mp4','최초 움직임','First movement','最初の動き'],['assets/kaiju-concept-03.jpg','형태 발전','Form development','形の発展'],['assets/kaiju-concept-02.jpg','배경 발전','Environment development','背景の発展']],
      [['assets/kaiju-no-depth.jpg','뎁스 적용 전 합성 이미지','Composite before depth treatment','デプス処理前の合成'],['assets/kaiju-depth.mp4','인공 뎁스 자료','Artificial depth pass','人工デプス素材']],
      [['assets/bca0939a49877731b28c333e.mp4','합성 브레이크다운','Compositing breakdown','合成ブレイクダウン']]
    ]
  },
  castle: {
    index:2,tools:'Nuke · Photoshop',
    meta:{
      ko:{title:'성 매트페인팅',role:'매트페인팅 · 컴포지팅',time:'약 열흘',intro:'관광지의 성터를 중세 풍경으로 바꾼 작업입니다. 여러 성 이미지에서 탑과 성벽을 분리해 배치하고, 하늘과 주변 환경을 더했습니다. 촬영 영상의 움직임에 맞춘 뒤 회화 스타일을 적용했습니다.',chapters:[
        ['사용한 소스와 풍경 재구성','서로 다른 성 사진에서 탑과 성벽을 분리하고, 인물·천막·열기구·양·나무통을 더했습니다. 원래 성터와 이어지도록 크기와 위치를 조정했습니다.'],
        ['포토샵 덩굴 합성','왼쪽 성과 중앙 탑에 덩굴을 포토샵으로 따로 합성했습니다. 왼쪽은 원본 사진과 덩굴을 더해 분리한 성 소스를, 중앙은 촬영 장면에서 탑에 덩굴을 입히기 전후를 보여줍니다. 원래 건물에 있던 덩굴이 아닙니다.'],
        ['움직이는 영상에 맞추기','추가한 성과 주변 요소가 촬영 영상의 움직임을 따라가도록 트래킹하고 위치와 원근을 조정했습니다. 아래 화면은 합성과 1차 그레이딩을 마쳤지만 회화 필터는 넣기 전 단계입니다.'],
        ['회화풍 마무리','첨부한 그림을 Nuke StyleTransfer의 스타일 이미지로 사용했습니다. 변환된 결과를 원래 영상과 섞고 색조와 그레인을 조정했습니다. 적용 전·후 스틸을 드래그해 비교할 수 있습니다.']]},
      en:{title:'Castle Matte Painting',role:'Matte Painting · Compositing',time:'About 10 days',intro:'I transformed castle ruins at a tourist site into a medieval setting. I cut architectural elements from several castle images, rebuilt the surroundings and sky, matched the moving shot, and applied a painterly style.',chapters:[
        ['Sources and environment','I assembled towers and walls from different castle photos, then added people, tents, a hot-air balloon, a sheep, and a barrel. I adjusted their scale and placement against the original ruins.'],
        ['Adding ivy in Photoshop','I composited ivy onto the left castle and central tower separately in Photoshop. The pairs show the left castle photograph and extracted element with ivy, then the central tower before and after the ivy treatment in the shot. The ivy was added for this work.'],
        ['Matching the moving shot','I tracked the shot and adjusted the placement and perspective of the architecture and environment as the footage moved. This frame is after the first grade but before the painterly treatment.'],
        ['Painterly finish','I used the painting as the style input for Nuke StyleTransfer. I mixed the transfer with the original shot to add its color and texture, then adjusted hue and grain. Drag the image to compare stills before and after the treatment.']]},
      ja:{title:'城のマットペイント',role:'マットペイント・コンポジット',time:'約10日',intro:'観光地の城跡を中世の風景に変えた作品です。複数の城の画像から塔や城壁を切り出し、空と周辺環境を加えました。動く映像に合わせた後、絵画のスタイルを適用しました。',chapters:[
        ['使用した素材と風景の再構成','複数の城の写真から塔や城壁を切り出し、人物・テント・気球・羊・樽を加えました。元の城跡につながるよう大きさと位置を調整しました。'],
        ['Photoshopで蔦を合成','左側の城と中央の塔には、Photoshopでそれぞれ蔦を合成しました。左側は元の写真と蔦を加えた切り抜き素材、中央は撮影したシーン内の塔に蔦を加える前後を示しています。元の建物に生えていた蔦ではありません。'],
        ['動く映像に合わせる','追加した城や周囲の素材をトラッキングし、位置と遠近感を調整しました。この画面は合成と最初の色調整を終え、絵画風の処理を加える前の段階です。'],
        ['絵画風の仕上げ','この絵をNukeのStyleTransferのスタイル画像として使用しました。変換結果を元の映像と混ぜて色と質感を加え、色相とグレインを調整しました。画像をドラッグして適用前後を比較できます。']]}
    },
    media:[
      [['assets/castle-source-left.jpg','왼쪽 성 소스','Left castle source','左側の城素材'],['assets/castle-source-main.jpg','성벽과 탑 소스','Walls and towers','城壁と塔の素材'],['assets/castle-source-far.jpg','먼 성 소스','Distant castle','遠景の城素材'],['assets/castle-source-people.jpg','축제 인물','Festival people','祭りの人物'],['assets/castle-source-balloon.jpg','열기구','Hot-air balloon','気球'],['assets/castle-source-tents.jpg','천막과 인물','Tents and people','テントと人物'],['assets/castle-source-sheep.jpg','양','Sheep','羊'],['assets/castle-source-barrel.jpg','나무통','Barrel','樽']],
      [['assets/castle-ivy-left-before.jpg','왼쪽 성 · 원본 사진','Left castle · source photo','左側の城 · 元写真'],['assets/castle-ivy-left-after.png','왼쪽 성 · 덩굴 합성 소스','Left castle · ivy composite','左側の城 · 蔦の合成素材'],['assets/castle-ivy-tower-before.png','중앙 탑 · 덩굴 합성 전','Central tower · before ivy','中央の塔 · 蔦の合成前'],['assets/castle-ivy-tower-after-user.png','중앙 탑 · 덩굴 합성 후','Central tower · after ivy','中央の塔 · 蔦の合成後']],
      [['assets/804239bbebc42a77d25cd85f.mp4','원본 촬영 영상','Original footage','元映像'],['assets/castle-prestyle.jpg','회화 필터 적용 전 그레이딩','Graded composite before style','絵画処理前の合成']],
      [['assets/castle-style-ref.jpg','StyleTransfer에 사용한 그림','Painting used for StyleTransfer','StyleTransferに使った絵']]
    ]
  },
  rope: {
    index:3,tools:'Nuke',
    meta:{
      ko:{title:'클라이밍 로프 제거',role:'리무빙 · 컴포지팅',time:'—',intro:'클라이밍 장면에서 움직이는 로프와 화면 하단의 인물을 제거했습니다. 원본 영상을 다시 분석한 뒤, 로프가 걸친 배경을 통째로 교체하는 방식으로 작업했습니다.',chapters:[
        ['원본과 결과','움직이는 로프와 화면 하단의 인물을 제거해 등반하는 인물만 남겼습니다. 원본과 결과를 비교할 수 있습니다.'],
        ['방법을 바꾼 이유','로프 제거 노드, 로토, 트래킹 후 로토를 시도했습니다. 하지만 과격하게 움직이는 로프만 지우는 방식으로는 안정적인 결과를 얻기 어려웠습니다. 원본을 다시 살펴보니 배경의 움직임이 매우 적어, 로프가 지나가는 배경 전체를 교체하는 방향으로 바꿨습니다.'],
        ['인물과 겹치는 구간','배경 교체만으로는 인물과 겹치는 로프를 처리할 수 없었습니다. 이 구간은 인물의 윤곽을 로토스코핑해 따로 분리했습니다. 빨간 선은 그때 작업한 경계입니다.']]},
      en:{title:'Climbing Rope Removal',role:'Cleanup · Compositing',time:'—',intro:'I removed the moving rope and people at the bottom of a climbing shot. After studying the source again, I replaced the background covered by the rope as a whole.',chapters:[
        ['Original and result','I removed the moving rope and people at the bottom of the frame, leaving the climber. Compare the original and finished shots.'],
        ['Why I changed approach','I tried a rope-removal node, roto, and tracked roto. The rope moved too violently for an isolated removal to hold consistently. On reviewing the footage, I found very little movement in the background, so I replaced the background behind the rope as a whole.'],
        ['Where rope crosses the climber','Replacing the background alone could not resolve the rope crossing the climber. I isolated the performer’s outline with rotoscoping in that area. The red line shows the worked boundary.']]},
      ja:{title:'クライミングのロープ除去',role:'リムービング・コンポジット',time:'—',intro:'クライミング映像で動くロープと画面下の人物を除去しました。元映像を見直し、ロープが重なる背景全体を差し替える方法に変更しました。',chapters:[
        ['元映像と完成映像','動くロープと画面下の人物を除去し、登る人物を残しました。元映像と完成映像を比較できます。'],
        ['方法を変更した理由','ロープ除去ノード、ロト、トラッキング後のロトを試しました。しかし激しく動くロープだけを安定して消すのは困難でした。背景の動きがごく少ないと分かり、ロープの通る背景全体を差し替えました。'],
        ['人物と重なる部分','背景の差し替えだけでは人物と重なるロープを処理できず、この部分の人物の輪郭をロトスコープで分離しました。赤い線が作業した境界です。']]}
    },
    media:[
      [['assets/d3f9e10f46cb478219aa0f7d.mp4','원본 영상','Original shot','元映像'],['assets/e2865b6485cc7061561fe77b.mp4','완성 영상','Finished shot','完成映像']],
      [['assets/rope-before-still.jpg','교체 전 원본','Before replacement','差し替え前'],['assets/rope-after-still.jpg','배경 교체 후','After replacement','差し替え後']],
      [['assets/rope-roto.jpg','인물과 로프가 겹치는 구간의 로토','Roto where rope crosses the climber','人物とロープが重なる部分のロト']]
    ]
  },
  dance: {
    index:6,tools:'Nuke',
    meta:{
      ko:{title:'전통춤 인물 합성',role:'로토스코핑 · 컴포지팅',time:'약 33일',intro:'전통 축제에서 춤추는 인물을 원본 영상에서 분리해 AI로 제작한 배경에 합성했습니다. 처음 계획했던 키잉과 로토의 역할은 촬영 배경의 다른 사람들 때문에 바뀌었습니다.',chapters:[
        ['의상은 키잉, 나머지는 로토','처음에는 의상을 키잉으로 분리하고 나머지를 로토스코핑할 계획이었습니다. 하지만 인물 뒤로 사람들이 지나갈 때마다 의상 키잉이 매끄럽게 이어지지 않았습니다. 붉은 선은 키잉 후에도 따로 잡아야 했던 바깥 윤곽입니다.'],
        ['결국 외곽은 모두 로토로','키잉 결과도 활용했지만 인물의 바깥 윤곽은 모두 로토스코핑으로 분리했습니다. 특히 손가락과 부채는 움직임이 빠르고 불규칙해 외곽을 따는 데 시간이 많이 들었습니다.'],
        ['새 배경에 배치','분리한 인물을 AI로 만든 배경에 배치하고, 바닥에 그림자를 더해 접지감을 만들었습니다. 완성 영상은 상단에서, 원본과 합성 과정은 아래 브레이크다운에서 볼 수 있습니다.']]},
      en:{title:'Traditional Dance Rotoscoping',role:'Rotoscoping · Compositing',time:'About 33 days',intro:'I isolated a dancer at a traditional festival and composited him into an AI-created background. People moving behind him changed my initial plan for combining keying and rotoscoping.',chapters:[
        ['Key the costume, roto the rest','I initially planned to key the costume and rotoscope the remaining parts. Whenever people crossed behind the dancer, the costume key stopped holding cleanly. The red outline shows the outer edge I still had to rotoscope.'],
        ['Rotoscoping the full outline','I still used the key, but rotoscoped the entire outer outline. The fast, irregular movement of the fingers and fan took much of the time.'],
        ['Compositing the new background','I placed the isolated dancer into the AI-created background and added a ground shadow. The final film is above; the breakdown below shows the original and compositing stages.']]},
      ja:{title:'伝統舞踊のロトスコープ',role:'ロトスコープ・コンポジット',time:'約33日',intro:'伝統的な祭りで踊る人物を元映像から分離し、AIで制作した背景に合成しました。背後を通る人々のため、当初考えたキーイングとロトスコープの使い分けを変更しました。',chapters:[
        ['衣装はキーイング、ほかはロト','最初は衣装をキーイングで分離し、ほかの部分をロトスコープする予定でした。しかし背後を人が通るたびに衣装のキーが安定しませんでした。赤い線は別途ロトが必要になった外側の輪郭です。'],
        ['輪郭はすべてロトで分離','キーイングの結果も使いましたが、人物の外側の輪郭はすべてロトで分離しました。特に指と扇子は動きが速く不規則で、時間がかかりました。'],
        ['新しい背景への合成','分離した人物をAIで作った背景に配置し、床に影を加えました。完成映像は上、ブレイクダウンは下で見られます。']]}
    },
    media:[
      [['assets/2ed78b063be397949417c939.mp4','원본 영상','Original footage','元映像'],['assets/dance-roto-outline.jpg','키잉 후에도 필요한 외곽 로토','Outer roto alongside keying','キーイング後も必要な輪郭のロト']],
      [['assets/d184160b68ba561a87ee3119.mp4','로토 스플라인','Roto splines','ロトのスプライン'],['assets/5ffba76d5c0065ec6a637671.mp4','알파 매트','Alpha matte','アルファマット']],
      [['assets/96a93a700edc14df35bf357c.mp4','원본·로토·완성 브레이크다운','Original, roto and final breakdown','元映像・ロト・完成のブレイクダウン']]
    ]
  }
};
window.caseByIndex = {3:'rope',0:'horror',1:'kaiju',2:'castle',6:'dance'};
