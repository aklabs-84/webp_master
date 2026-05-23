# 🎨 AI 4컷 만화 완벽 생성 가이드 (K-웹툰 스타일)

이 가이드는 어떤 새로운 앱이나 프로젝트를 기획하더라도, 사용자의 공감을 이끌어내는 고품질의 '한국형 일상툰' 4컷 만화를 일관성 있게 생성하기 위한 공식 문서입니다.

## 1. 📖 스토리 및 대사 기획 (기승전결 4단계 공식)
한국 유저(K-유저)의 공감을 이끌어내기 위해서는 거창한 스토리보다 **'일상 속의 작은 불편함과 속시원한 해결'**에 집중해야 합니다.

- **1컷 (위기):** 유저가 겪는 스트레스 상황. (예: "아... 또 용량 꽉 찼어? 더 이상 지울 것도 없는데...")
- **2컷 (고뇌):** 불편함으로 인한 내적 갈등이나 슬픔. (예: "우리 강아지 사진을 어떻게 지워 ㅠㅠ 절대 못 지워...")
- **3컷 (구원):** 우리가 만든 '앱(해결책)'의 극적인 등장. (예: "그럴 땐 WebP 마스터! 화질은 그대로, 용량만 반토막 내줄게!")
- **4컷 (환희):** 문제가 완벽히 해결된 사이다 결말. (예: "대박! 용량 완전 널널해졌어! 무한 저장 가즈아~!!")

## 2. 👗 초정밀 캐릭터 프롬프트 작성법
AI가 매 컷마다 다른 사람을 그리지 않도록, 주인공의 외형을 아주 구체적으로 고정해야 합니다.

**[캐릭터 프롬프트 템플릿]**
> `Character: A young Korean woman with short wavy dark brown hair, wearing a loose yellow hoodie and round black glasses.`
* 💡 **Tip:** 헤어스타일, 머리색, 핵심 의상(색상 포함), 특징적인 악세사리(안경 등)를 반드시 명시하세요.

## 3. 💬 한글 텍스트 깨짐 방지 노하우
AI 이미지 생성기에서 완벽한 한글 타이포그래피를 얻으려면 아래의 프롬프트 공식을 문자 그대로 삽입하세요.

**[타이포그래피 강제 프롬프트]**
> `A large speech bubble contains the exact Korean text: "여기에 원하는 한글 대사 입력". The text must be perfectly spelled in Korean Hangul.`

## 4. 🧩 레퍼런스(Reference) 기법 실전 (캐릭터 통일성 100%)
아무리 프롬프트를 잘 써도 4장을 따로 뽑으면 미세하게 작화가 달라집니다. 이를 완벽하게 통일하는 방법입니다.

1. **1컷 마스터피스 뽑기:** 위에서 만든 프롬프트로 1컷(위기) 이미지를 여러 번 생성하여 가장 마음에 드는 1장을 고릅니다.
2. **레퍼런스 이미지 설정:** 선택된 1컷 이미지를 AI 이미지 생성기의 `ImagePaths` (또는 Reference Image) 기능에 원본으로 주입합니다.
3. **2~4컷 생성:** 기준점이 되는 1컷의 화풍과 캐릭터를 AI가 똑같이 따라 그리면서, 대사와 상황만 변경된 2, 3, 4컷을 차례대로 생성해 냅니다.

## 5. 💻 README.md 적용 템플릿
생성된 4장의 1:1 이미지를 깃허브 README에 카드뉴스처럼 가로로 깔끔하게 배치하는 HTML 코드입니다.

```html
<div style="display: flex; gap: 10px; justify-content: center; margin-bottom: 20px;">
  <img src="public/comic/comic_1.png" alt="1컷 상황" width="24%">
  <img src="public/comic/comic_2.png" alt="2컷 상황" width="24%">
  <img src="public/comic/comic_3.png" alt="3컷 상황" width="24%">
  <img src="public/comic/comic_4.png" alt="4컷 상황" width="24%">
</div>
```

*(참고: README.md 맨 하단에는 항상 `**Powered by [Aklabs](https://litt.ly/aklabs)**` 링크를 삽입하는 것을 잊지 마세요!)*
