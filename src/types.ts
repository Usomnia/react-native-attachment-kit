/** 화면 모드: 기기 설정 따름 / 라이트 강제 / 다크 강제 */
export type Appearance = "system" | "light" | "dark"
/**
 * 첨부 메뉴 바의 선택된 탭 표시.
 * - "tint"(기본): 글자·아이콘만 테마색 (기존과 같음). 진한 테마색은 다크 모드·사진 위 유리에서 잘 안 보일 수 있음
 * - "filled": 선택 캡슐을 테마색으로 채우고 글자·아이콘은 흰색 (사진·유리 바탕에 상관없이 잘 읽힘. 흰 글자 대비가 모자라면 채움색을 어둡게)
 */
export type AttachMenuSelectedStyle = "tint" | "filled"

/** 모듈이 번역을 내장한 언어 코드 (ISO 639-1, 59개) */
export type SupportedLanguageCode = "af" | "ar" | "be" | "bg" | "bn" | "ca" | "cs" | "cy" | "da" | "de" | "el" | "en" | "eo" | "es" | "et" | "fa" | "fi" | "fr" | "ga" | "gl" | "gu" | "he" | "hi" | "hr" | "ht" | "hu" | "id" | "is" | "it" | "ja" | "ka" | "kn" | "ko" | "lt" | "lv" | "mk" | "mr" | "ms" | "mt" | "nl" | "no" | "pl" | "pt" | "ro" | "ru" | "sk" | "sl" | "sq" | "sv" | "sw" | "ta" | "te" | "th" | "tl" | "tr" | "uk" | "ur" | "vi" | "zh"

/** languageCode 옵션 타입 — 지원 코드 자동완성 + 지역 코드가 붙은 값("pt-BR", "zh_Hans")도 허용 */
export type LanguageCode = SupportedLanguageCode | (string & {})

export interface ImageResult {
  originalUri: string // 원본 URI (ph:// 또는 file://)
  originalFileUri?: string // 원본 해상도의 파일 URI (file://) - 선택적
  originalWidth: number // 원본 width
  originalHeight: number // 원본 height
  uri?: string // resize된 이미지 URI (file://) - 선택적
  width?: number // resize된 width
  height?: number // resize된 height
  type: string // mime type
  caption?: string // 편집기에서 입력한 캡션
  fileName?: string // 파일명
  fileExtension?: string // 확장자
  fileSize?: number // 파일 크기 (bytes)
  /** "image"(기본) | "video" — mediaType: "all"/"video" 로 열었을 때 동영상이면 "video" */
  mediaType?: "image" | "video"
  /** 동영상: 길이(초, 소수) */
  duration?: number
  /**
   * 사진: thumbnail 옵션을 줬을 때 썸네일 file:// (uri 와 같은 결과 사진에서 만듦 — 방향·크롭·그리기 반영, EXIF 없음).
   * 동영상: 포스터 썸네일 (video.posterFormat 형식 — 기본 webp, 긴 변 512. thumbnail 옵션과 무관)
   */
  thumbnailUri?: string
  thumbnailWidth?: number
  thumbnailHeight?: number
  /** 사진 썸네일 파일 크기 (bytes) — thumbnail 옵션을 줬을 때만 */
  thumbnailFileSize?: number
  /** 동영상: 전송본 코덱·평균 비트레이트(bps) */
  videoCodec?: "h264" | "hevc" | string
  videoBitrate?: number
  /** 편집(trim/crop/overlay/음소거/품질 변경)했는지. false 면 원본을 그대로(리먹스) 보낸 것 */
  edited?: boolean
  /** 동영상 변환에 실패했을 때 (uri 없음). 사진·정상 동영상엔 없음. 앱이 취소했으면 "CANCELLED" */
  error?: string
  /** 앱이 cancelVideoProcessing 으로 취소한 동영상 (uri 없음) */
  cancelled?: boolean
  /** 동영상: 미리보기 영상 file:// (video.preview 를 줬고 만들었을 때). 소리 없음, 저화질 mp4 (moov 앞쪽) */
  previewUri?: string
  previewWidth?: number
  previewHeight?: number
  /** 초(소수) — preview.maxDurationSec 로 잘랐으면 그 길이 */
  previewDuration?: number
  /** bytes */
  previewFileSize?: number
  /** 평균 비트레이트(bps) — 파일 크기 ÷ 길이 */
  previewBitrate?: number
  /** 미리보기만 실패 (전송본 uri 는 정상). "ENCODE_FAILED" */
  previewError?: string
  /** 일부러 만들지 않음. "SOURCE_SMALL" = 전송본이 미리보기 기준보다 작거나 같음 (짧은 변 ≤ preview.height 이거나 파일이 예상 미리보기보다 작음) */
  previewSkipped?: string
}

/**
 * onProcessingStart — 갤러리에서 보낸 직후, 처리(사진 리사이즈·동영상 변환)를 시작하기 전에 한 번.
 * 앱은 이걸로 말풍선 자리를 먼저 만들고(비율·포스터·길이), 동영상은 onVideoProgress 로 진행률을 그린 뒤
 * onImageProcessed(index 같음)가 오면 실제 파일로 바꿉니다.
 */
export interface ProcessingStartEvent {
  /**
   * 이번 보내기의 ID. onVideoProgress / onImageProcessed 에도 같은 값이 붙음.
   * 동영상을 변환하는 동안에도 갤러리를 다시 열어 또 보낼 수 있으므로, 이벤트를 전역 리스너로 받는 앱은 이 값으로 구분
   */
  processingId: string
  total: number
  items: ProcessingStartItem[]
}

export interface ProcessingStartItem {
  index: number
  mediaType: "image" | "video"
  /** ph://… (iOS) / content://… (Android) */
  originalUri?: string
  /** 예상 결과 크기 (사진: 리사이즈 후, 동영상: 품질·크롭 반영). 비율용 */
  width: number
  height: number
  /** 동영상: 보낼 길이(초, 구간 반영) */
  duration?: number
  /** 동영상: 포스터 file:// (video.posterFormat 형식 — 기본 webp, 크롭·그리기 반영) — 변환이 끝나기 전 말풍선에 */
  thumbnailUri?: string
  thumbnailWidth?: number
  thumbnailHeight?: number
}

/**
 * 사진 썸네일 옵션 (GalleryOptions.thumbnail / EditorOptions.thumbnail).
 * 결과 사진(uri)을 만든 같은 이미지에서 만들어 ImageResult.thumbnailUri/Width/Height/FileSize 로 돌려줍니다 (onImageProcessed 에도).
 */
export interface ThumbnailOptions {
  /** 썸네일 최대 가로(px). mode "cover" 면 결과 가로가 정확히 이 값 (원본이 더 작으면 확대하지 않음) */
  maxWidth: number
  /** 썸네일 최대 세로(px). 생략하면 maxWidth 와 같음 */
  maxHeight?: number
  /**
   * "fit"(기본): 원본 비율 유지, maxWidth×maxHeight 상자 안에 맞춤 (예: 모먼트 목록)
   * "cover": 상자를 꽉 채우고 넘치는 부분은 가운데 기준으로 잘라냄 → 결과가 정확히 maxWidth×maxHeight (예: 프로필 아바타).
   *          원본이 상자보다 작으면 확대하지 않고 상자 비율로 가운데만 자름 (100×80 사진 + 200×200 → 80×80)
   */
  mode?: "fit" | "cover"
  /** 0~1, 기본 0.8 */
  quality?: number
  /** 기본 "webp". webp 인코딩이 안 되는 드문 경우 jpg 로 대신 (확장자는 thumbnailUri 로 확인) */
  format?: "webp" | "jpg"
}

/** 동영상 옵션 (GalleryOptions.video). mediaType 이 "video"/"all" 일 때만 의미 */
/** video.preview — 목록·카드용 미리보기 영상 (1.2.0). 모두 선택, 0 이하·틀린 값은 기본값 */
export interface VideoPreviewOptions {
  /** 짧은 변(px). 기본 360. 전송본이 이보다 작거나 같으면 만들지 않음 (previewSkipped "SOURCE_SMALL") */
  height?: number
  /** 평균 비트레이트(bps). 기본 450_000 */
  bitrate?: number
  /** 최대 fps. 기본 24. 원본이 더 낮으면 원본 그대로. iOS 만 — Android(media3 1.4.1)는 원본 fps 유지 */
  maxFps?: number
  /** 앞에서부터 이 길이(초)까지만. 기본 0 = 전송본 전체 */
  maxDurationSec?: number
  /** 기본 "h264" (호환성 때문에 h264 권장) */
  codec?: "h264" | "hevc"
}

export interface VideoOptions {
  /** 고를 수 있는 최대 길이(초). 기본 600 (10분). 넘는 동영상은 누르면 안내만. 0 = 제한 없음 */
  maxDurationSec?: number
  /** 전송 결과 최대 용량(MB). 기본 100. 추정치가 넘으면 더 낮은 품질로 자동 조정. 0 = 제한 없음 */
  maxFileSizeMB?: number
  /** 해상도 단계 (세로 px). 기본 [360, 480, 720, 1080]. 원본보다 큰 단계는 쓰지 않음(원본 유지) */
  qualities?: number[]
  /** 기본 품질 (세로 px). 기본 720. 원본이 더 작으면 원본 그대로 */
  defaultQuality?: number
  /** 구간 자르기 허용. 기본 true (편집 화면이 생기는 P2 부터) */
  allowTrim?: boolean
  /** 음소거 버튼 표시. 기본 true (P2 부터) */
  allowMute?: boolean
  /**
   * 편집 화면의 색 필터 [효과] 버튼 (원본 + 7개, 세기 슬라이더). 기본 true. false 면 버튼이 없고 필터 없이 보냄 (1.5.0, iOS + Android).
   * 고른 필터는 미리보기에 바로 보이고, 보낼 때 구간·해상도와 함께 영상에 구워짐 (소리 그대로, 포스터·previewUri 에도 반영)
   */
  allowFilter?: boolean
  /** 코덱. 기본 "h264". "hevc" 는 용량이 작지만 수신 기기 호환을 확인한 경우만 */
  codec?: "h264" | "hevc"
  /**
   * 동영상 포스터(썸네일) 파일 형식. 기본 "webp" (jpg 보다 작음). "jpg" 로 하면 예전처럼 jpg.
   * onProcessingStart / onImageProcessed 의 thumbnailUri 확장자가 이 값을 따름 (webp 인코딩이 안 되는 드문 경우엔 jpg 로 대신하니, 확장자는 uri 로 확인)
   */
  posterFormat?: "webp" | "jpg"
  /**
   * 목록·카드용 미리보기 영상(소리 없음, 저화질 mp4, moov 앞쪽, 키프레임 1초)을 전송본과 함께 만듦 — 전송본(트림·크롭·그리기·음소거가
   * 반영된 파일)에서 만들어 화면이 같음. 결과 previewUri 등. 없거나 false 면 예전과 같음, true 면 기본값 (1.2.0, iOS + Android)
   */
  preview?: boolean | VideoPreviewOptions
  /** 전송 전 변환 진행률 (동영상마다 0~1, 1% 이상 바뀔 때·최소 0.1초 간격) */
  onProgress?: (e: VideoProgressEvent) => void
  /**
   * 변환하는 동안 화면 가운데 진행 HUD(취소 버튼 포함)를 띄울지.
   * 기본: asyncProcessing 이 아니면 true, asyncProcessing: true 면 false —
   * 이벤트(onProcessingStart / onVideoProgress / onImageProcessed)로 말풍선에 진행 상황을 그리는 앱은 HUD 없이 씁니다.
   * HUD 가 없을 때 취소는 AttachmentKit.cancelVideoProcessing(index)
   */
  showProgressHUD?: boolean
}

export interface VideoProgressEvent {
  index: number
  total: number
  progress: number
  /** 어느 보내기의 진행률인지 (onProcessingStart 의 processingId) */
  processingId?: string
}

export interface SourceRect {
  x: number
  y: number
  width: number
  height: number
}

/**
 * 열림·닫힘(zoom) 중 움직이는 사진과 원래 자리 가림 판(hideSourceImage)이 보이는 영역의 화면 가장자리 여백.
 * 앱의 위·아래 반투명 바 높이를 주면, 바 밑에 걸친 사진이 바 "뒤로" 들어가는 것처럼 바 밖에서만 보입니다.
 * 빠진 값은 0. 단위·기준은 sourceRect 와 같음 (dp, 화면 기준)
 */
export interface SourceClipInsets {
  top?: number
  bottom?: number
  left?: number
  right?: number
}

/** updateSourceRect 인자 — 닫힐 때 돌아갈 자리. 잘라내기 키는 넘긴 것만 바뀜 (null = 자르지 않음) */
export interface ViewerSourceUpdate extends SourceRect {
  sourceBorderRadius?: number
  sourceBorderCorners?: ('topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight')[]
  sourceClipRect?: SourceRect | null
  sourceClipInsets?: SourceClipInsets | null
  underlayViewTag?: number | null
}

export interface GalleryOptions {
  maxSelection?: number
  maxWidth?: number // 최대 width
  maxHeight?: number // 최대 height
  /** 기본 "photo" = 사진만(동영상 권한도 요청 안 함). "all" = 사진+동영상 날짜순 혼합, "video" = 동영상만 */
  mediaType?: "photo" | "video" | "all"
  /** 동영상 옵션 (mediaType 이 video/all 일 때) */
  video?: VideoOptions
  /**
   * 사진 썸네일도 함께 만들기. 생략하면 지금처럼 사진 썸네일 없음.
   * 동영상 포스터는 이 옵션과 무관하게 기존 규칙 그대로 (video.posterFormat, 긴 변 512)
   */
  thumbnail?: ThumbnailOptions
  quality?: number
  allItemsText?: string
  selectedItemsText?: string
  doneButtonText?: string
  recentsAlbumText?: string
  /** 지원 언어 코드(59개). "pt-BR", "zh-Hant", "iw" 같은 값도 받아서 지원 코드로 정규화하고, 지원하지 않으면 영어(en)로 표시합니다. */
  languageCode?: LanguageCode
  autoCloseOnSelect?: boolean
  /**
   * 선택 방식.
   * - 'single': 한 장 즉시 선택형 (기존 maxSelection 0/1 동작 — 탭하면 바로 반환, 편집 ON 이면 탭 → 편집 → 전송)
   * - 'multi' : 체크(번호 배지) → (필요하면 편집) → 완료. maxSelection 이 1 이어도 멀티와 똑같이 동작하고,
   *             1장일 때 다른 사진을 고르면 기존 선택과 교체됩니다. autoCloseOnSelect 는 무시되며 maxSelection 생략/1 미만이면 1장.
   * 생략 시 기존 규칙으로 판단: autoCloseOnSelect 또는 maxSelection <= 1 → 단일, 그 외 멀티 (하위 호환)
   */
  selectionMode?: "single" | "multi"
  enableEditor?: boolean // 단일 이미지 선택 시 편집기 활성화 여부
  profileMode?: boolean // 1:1 프로필 크롭 모드 활성화 여부
  /**
   * 편집 화면(단일 사진)의 오른쪽 위 완료 버튼 문구 — 생략하면 "전송"(모듈 번역). 댓글 첨부처럼 보내는 게 아닐 때 "첨부" 등으로.
   * iOS + Android. 여러 장(multi) 편집의 체크 버튼엔 영향 없음
   */
  editorSendText?: string
  themeColor?: string // 테마 컬러 지정 (ex: "#FFEB3B")
  /**
   * 화면 모드. "system"(기본)은 기기 설정을 따르고, "light"/"dark" 는 강제합니다.
   * 생략하면 init / setDefaults 의 appearance 기본값을 씁니다.
   */
  appearance?: Appearance
  asyncProcessing?: boolean // 완전 비동기 이벤트 리턴 여부
  onSelectionChange?: (event: SelectionChangeEvent) => void
  onImageProcessed?: (event: any) => void
  /** 처리 시작 (보낸 직후 한 번) — 모든 자리의 미디어 종류·예상 크기·동영상 포스터. ProcessingStartEvent 참고 */
  onProcessingStart?: (event: ProcessingStartEvent) => void
  /**
   * 갤러리 아래에 첨부 메뉴(갤러리 / 위치 / 파일)를 보여줍니다. 기본 false.
   * 위치 탭: iOS 는 Apple 지도(키 필요 없음), Android 는 Google 지도 — 앱의 AndroidManifest 에
   * `com.google.android.geo.API_KEY` meta-data 가 있어야 지도가 그려집니다 (주소 변환은 기기 내장 Geocoder).
   */
  showAttachMenu?: boolean
  /**
   * 위치 보내기 때 지도 캡처 이미지를 만들지 (기본 true = 예전과 같음).
   * false 면 캡처 없이 위치 정보만 바로 보냅니다 — AttachLocationResult 에 imageUri/imagePath/imageWidth/imageHeight 가 없고,
   * imageSpanMeters 는 캡처했을 때와 같은 값이 옵니다. 받는 쪽은 renderLocationThumbnail 로 썸네일을 그립니다.
   */
  captureLocationImage?: boolean
  /**
   * (Android) 첨부 메뉴 바의 아래 여백 조정 (dp).
   * attachMenuSinkIntoNav: 바가 내비게이션 바 영역으로 내려앉는 정도. 기본 12 (지금 모양). 0 이면 내비게이션 바 바로 위.
   * attachMenuMinBottomMargin: 화면 아래와의 최소 간격. 기본 8.
   * iOS 는 무시.
   */
  attachMenuSinkIntoNav?: number
  attachMenuMinBottomMargin?: number
  /** 첨부 메뉴 선택 탭 표시 (기본: init/setDefaults 값, 없으면 "tint"). AttachMenuSelectedStyle 참고 */
  attachMenuSelectedStyle?: AttachMenuSelectedStyle
  /**
   * 위치 탭에서 위치를 보냈을 때 호출됩니다. 이때 openGallery 는 빈 배열로 끝납니다.
   */
  onLocationSelected?: (location: AttachLocationResult) => void
  /**
   * 파일 탭에서 파일을 보냈을 때 호출됩니다 (앱 캐시/임시 폴더로 복사된 파일). 이때 openGallery 는 빈 배열로 끝납니다.
   * Android 는 시스템 파일 선택기(내부 저장 공간 탐색), iOS 는 파일 앱 선택기를 씁니다.
   * 복사에 실패한 파일이 있으면 두 번째 인자 failed 로 { name, error } 목록이 옵니다 (없으면 undefined).
   * 복사본은 iOS tmp/AttachmentKitFiles, Android cache/AttachmentKitFiles 에 있고 24시간이 지난 것은 다음 갤러리 열기 때 지워지므로 바로 옮기거나 업로드하세요.
   */
  onFilesSelected?: (files: AttachFileResult[], failed?: AttachFileFailure[]) => void
  openDuration?: number
  closeDuration?: number
}

/** 첨부 메뉴 > 파일 에서 복사에 실패한 파일 */
export interface AttachFileFailure {
  /** 원래 파일 이름 */
  name: string
  /** 실패 사유 (네이티브 오류 메시지) */
  error: string
}

/** 첨부 메뉴 > 파일 에서 보낸 파일 (앱 캐시/임시 폴더로 복사본) */
export interface AttachFileResult {
  /** file:// URI */
  uri: string
  /** 파일 경로 */
  path: string
  /** 원래 파일 이름 */
  name: string
  /** 바이트 */
  size: number
  mimeType: string
}

/** 첨부 메뉴 > 위치 에서 보낸 위치 */
export interface AttachLocationResult {
  latitude: number
  longitude: number
  /** 정확도(m). 내 현재 위치를 보낼 때만 */
  accuracy?: number
  /** 장소 이름 (장소를 골랐을 때) */
  title?: string
  /** 주소 */
  address?: string
  /** 내 현재 위치를 보냈는지 (false = 지도에서 옮긴 위치 또는 장소) */
  isCurrentLocation: boolean
  /** 보낸 지점의 지도 캡처 (세로형 480×1040 webp (9:19.5), 내 위치 점 없이 핀만). 캡처 실패 시 없음 */
  imageUri?: string
  imagePath?: string
  imageWidth?: number
  imageHeight?: number
  /** 보낸 위치와 별개로, 보낸 순간의 내 현재 위치 (권한이 있고 위치를 알 때만) */
  currentLatitude?: number
  currentLongitude?: number
  /** 내 현재 위치 정확도(m) */
  currentAccuracy?: number
  /** 지도 이미지에 내 위치 점을 그렸는지 ("내 위치 공유" 토글 — 기본 끔, 선택은 기기에 기억) */
  includesMyLocation?: boolean
  /** 마커 종류 (지도 뷰어가 같은 아이콘을 그리도록): "current" 내 위치 / "pin" 지도에서 옮긴 지점 / "place" 장소 */
  markerType?: 'current' | 'pin' | 'place'
  /** (iOS) 장소 종류 — MKPointOfInterestCategory rawValue. 장소일 때만 */
  placeCategory?: string
  /** 보낸 이미지 가로가 덮는 실제 거리(m) — 지도 뷰어를 같은 축척으로 열 때 (captureLocationImage: false 여도 옴) */
  imageSpanMeters?: number
}

/**
 * 위치 메시지 말풍선 지도 썸네일 — 이 기기에서 위치 정보만으로 그려 캐시합니다.
 * AttachLocationResult 값을 그대로 넘기면 보낸 화면과 같은 마커·축척으로 그립니다.
 */
export interface LocationThumbnailOptions {
  latitude: number
  longitude: number
  /** 썸네일 가로 (dp/pt). 결과 이미지는 기기 배율을 곱한 px */
  width: number
  /** 썸네일 세로 (dp/pt). aspect 를 주면 생략 (aspect 가 우선) */
  height?: number
  /**
   * 세로를 가로에서 계산: "square" 1:1 / "portrait" 9:19.5 (보내는 지도 이미지와 같은 비율) /
   * "device" 이 기기 화면 세로 비율 (지도 뷰어를 열 때 말풍선 이미지가 화면을 꼭 맞게 채움).
   * 생략하면 height 를 그대로 씁니다.
   */
  aspect?: 'square' | 'portrait' | 'device'
  /**
   * 결과 이미지 최대 크기 (px). 비율을 유지한 채 이 안에 들어가게 줄입니다.
   * 둘 다 생략하면 512 × 512, 하나만 주면 다른 쪽은 제한하지 않습니다.
   * 예: width 170 + aspect "device" + maxWidth 512 + maxHeight 1152 → 3배 기기에서 약 510×1105 px (세로가 512 로 잘리지 않음)
   */
  maxWidth?: number
  /** 결과 이미지 최대 세로 (px). maxWidth 참고 */
  maxHeight?: number
  /**
   * AttachLocationResult.markerType — 마커 아이콘. 생략하면 "pin".
   * "none" 이면 마커 없이 지도만 그립니다 (프로필 배경 등). 내 위치 점(myLatitude/myLongitude)은 넘기면 그대로 그립니다.
   */
  markerType?: 'current' | 'pin' | 'place' | 'none'
  /** (iOS 아이콘) AttachLocationResult.placeCategory */
  placeCategory?: string
  /** 썸네일 가로가 덮는 실제 거리(m). AttachLocationResult.imageSpanMeters. 없으면 400. zoomLevel 을 주면 무시 */
  spanMeters?: number
  /**
   * 웹 지도(Google/Mapbox/Leaflet)와 같은 뜻의 줌 레벨 (2~21 로 맞춤, 소수 가능). 주면 spanMeters 보다 우선합니다.
   * 위도와 width(dp/pt)로 넓이를 계산하므로 iOS·Android 가 같은 넓이로 보입니다
   * (가로가 덮는 거리 = 156543.03392 × cos(위도) × width / 2^zoomLevel m). 예: 도시 ≈ 10~11, 나라 ≈ 5~6
   */
  zoomLevel?: number
  /**
   * 보낸 쪽이 "내 위치 공유"를 켰을 때(includesMyLocation)의 내 위치 — 있으면 파란 점을 그리고
   * 두 점이 다 들어오게 범위를 넓힙니다. 공유를 안 켰으면 넘기지 마세요.
   */
  myLatitude?: number
  myLongitude?: number
  /** 마커 색 (기본: setDefaults 의 themeColor) */
  themeColor?: string
  /** 지도 모드. "system" 은 지금 기기/앱 화면 모드. 생략하면 setDefaults 의 appearance */
  appearance?: Appearance
}

export interface LocationThumbnailResult {
  /** file:// (캐시 파일, webp) */
  uri: string
  path: string
  /** 픽셀 크기 */
  width: number
  height: number
  /** 캐시에서 바로 꺼냈는지 */
  cached: boolean
}

/**
 * 지도 뷰어 (위치 메시지를 눌렀을 때). AttachLocationResult 의 값을 그대로 넘기면 보낸 화면과 같은 마커·축척으로 열립니다.
 * sourceRect + sourceImageUri 를 주면 말풍선 이미지가 화면을 채우며 지도로 바뀌고(스티키), 닫을 땐 반대로 돌아갑니다.
 */
/** 좌표 → 주소 (기기 지오코더, 무료). 결과는 디스크에 캐시됩니다 */
export interface ReverseGeocodeOptions {
  latitude: number
  longitude: number
  /**
   * 주소 언어. 앱 언어 코드 그대로 ('ko', 'en', 'ja', 'zh-Hans', 'zh-TW', 'pt-BR' …) — 모듈 UI 언어 목록으로 줄이지 않습니다.
   * 생략하면 setDefaults / init 의 languageCode (넘긴 그대로)
   */
  languageCode?: string
}

export interface ReverseGeocodeResult {
  /** 전체 주소. 위치 탭 address 와 같은 형식 (시·도 시·군·구 동 도로 번지, 국가명 없음). 결과가 없으면 null */
  address: string | null
  /** 목록용 짧은 주소 (동/도로 + 번지). 없으면 null */
  shortAddress: string | null
  /** 디스크(또는 메모리) 캐시에서 바로 꺼냈는지 */
  cached: boolean
}

/**
 * reverseGeocode reject 코드
 *  - E_INVALID_COORDINATE: 범위를 벗어난 좌표 / NaN
 *  - E_GEOCODE_UNAVAILABLE: (Android) 기기에 Geocoder 가 없음
 *  - E_GEOCODE_THROTTLED: 요청 제한(iOS 앱당 분당 약 50건 등) — 잠시 뒤 다시 시도
 *  - E_GEOCODE_TIMEOUT: 지오코더가 8초 안에 답하지 않음
 *  - E_GEOCODE_NETWORK: 오프라인
 *  - E_GEOCODE_FAILED: 그 밖의 오류
 * 오류는 캐시하지 않습니다
 */
export type ReverseGeocodeErrorCode =
  | 'E_INVALID_COORDINATE' | 'E_GEOCODE_UNAVAILABLE' | 'E_GEOCODE_THROTTLED'
  | 'E_GEOCODE_TIMEOUT' | 'E_GEOCODE_NETWORK' | 'E_GEOCODE_FAILED'

export interface MapViewerOptions {
  latitude: number
  longitude: number
  /** 장소 이름 */
  title?: string
  /** 주소. 생략하면 기기 지오코더로 채움 (reverseGeocode 와 같은 캐시, 언어는 languageCode ?? setDefaults 의 languageCode) */
  address?: string
  /** AttachLocationResult.markerType — 보낸 화면과 같은 마커 */
  markerType?: 'current' | 'pin' | 'place'
  /** (iOS) AttachLocationResult.placeCategory */
  placeCategory?: string
  /** AttachLocationResult.imageSpanMeters — 처음 축척을 말풍선 이미지와 맞춤 */
  spanMeters?: number
  /** "길찾기" 버튼 표시 (기본 true) */
  showDirections?: boolean
  /**
   * 확대 한도 — 웹 지도 줌 레벨 (renderLocationThumbnail 의 zoomLevel 과 같은 뜻, 2–21, 소수 가능).
   * maxZoomLevel: 이보다 가까이(자세히) 못 봄 — 예: 12 면 구·동 수준까지만 보여 집 위치가 특정되지 않음 (프로필 지도).
   * minZoomLevel: 이보다 멀리 못 봄. 처음 축척(spanMeters)·"내 위치와 함께 보기"가 한도 밖이면 한도 안으로 맞춰짐.
   * 둘 다 없으면 지도 기본 범위 (채팅 위치 말풍선은 그대로).
   */
  minZoomLevel?: number
  maxZoomLevel?: number
  /** 말풍선 이미지 위치 (measureInWindow 값 그대로, dp/pt). 있으면 스티키 애니메이션 */
  sourceRect?: SourceRect
  /**
   * 말풍선 이미지 (https:// 또는 file://). 못 불러오면 이미지 없이 지도만 엶.
   * sourceRect 와 비율이 달라도 됩니다 (예: 4:3 칸 + 화면 비율 이미지) — 칸 안에 가운데 크롭(cover)으로 그려
   * 첫 프레임이 말풍선(resizeMode="cover")과 같고, 열리며 잘린 위아래가 펼쳐집니다 (닫을 땐 반대)
   */
  sourceImageUri?: string
  /** 말풍선 이미지 라운드 (dp/pt, 기본 12) */
  sourceCornerRadius?: number
  /**
   * 닫기 애니메이션이 "시작"될 때 (durationMs = 닫기 애니메이션 길이). 프로미스는 다 닫힌 뒤에 끝나므로,
   * 키보드 복귀처럼 닫힘과 동시에 하고 싶은 일은 여기서. Android 는 이 시점에 뷰어 창이 입력 포커스를 내려놓음
   */
  onViewerWillClose?: (e: { durationMs: number }) => void
  /** 마커·버튼 색 (기본: setDefaults 의 themeColor) */
  themeColor?: string
  languageCode?: LanguageCode
  appearance?: Appearance
}

/** 뷰어의 동영상 페이지 정보 (ViewerOptions.videos) */
export interface ViewerVideo {
  /** http(s) 또는 file:// */
  uri: string
  /** 초. 모르면 생략 (불러온 뒤 채움) */
  duration?: number
  /** 절대 경로(file:// 없음). 파일이 있으면 그걸로 재생, 없으면 스트리밍하고 다 받으면 이 경로에 저장 */
  cacheFile?: string
  width?: number
  height?: number
  /**
   * 초(소수). 이 페이지를 처음 열 때 이 위치부터 재생 (1.2.1). 생략·0 = 처음.
   * 음수이거나 길이 이상이면 처음부터. 열기 애니메이션 동안은 포스터, 영상은 그 위치로 옮긴 뒤에 나타남
   * (처음 장면이 비치지 않음). 다른 페이지로 넘겼다 돌아오면 지금처럼 처음부터. 스트리밍·캐시 파일 모두
   */
  startTime?: number
}

/** onViewerWillClose 인자 (1.2.1) */
export interface ViewerWillCloseEvent {
  /** 닫을 때 보고 있던 페이지 */
  currentIndex: number
  /**
   * 동영상 페이지 번호 → 마지막 재생 위치(초, 소수). 이번에 재생한 동영상 페이지만 (사진·열지 않은 페이지는 없음).
   * 끝까지 봤으면 길이. 하나도 없으면 생략
   */
  videoPositions?: Record<number, number>
}

/**
 * 뷰어 상단 소셜 액션 아이콘(좋아요·댓글·책갈피)의 종류 — onViewerAction.action.
 * 'commentSend' = 네이티브 댓글 입력창(ViewerActions.commentInput)에서 보내기를 누름 (text 와 함께)
 */
export type ViewerActionKind = 'like' | 'comment' | 'bookmark' | 'commentSend' | 'commentPhoto' | 'commentPhotoRemove'

/** 뷰어 안 댓글 입력창 색 (앱 테마 값을 넘김 — 생략하면 HeyTalk 기본색). hex 또는 rgba() */
export interface ViewerCommentTheme {
  /** 보내기 버튼·커서 */
  primary?: string
  text?: string
  placeholder?: string
  /** 입력칸 바탕(블러 위 60% 틴트)·테두리 */
  fieldBackground?: string
  fieldBorder?: string
  /** 왼쪽 사진 버튼 원 바탕·아이콘 */
  sideButtonBackground?: string
  sideButtonIcon?: string
  /** 아래 그라데이션 색 (입력창 위 → 화면 끝) */
  wrapperBackground?: string
}

/**
 * 뷰어 안 네이티브 댓글 입력창 (ViewerActions.commentInput). 넘기면 댓글 아이콘을 눌렀을 때 뷰어 위로 입력창과 키보드가
 * 올라오고, 보내기를 누르면 onViewerAction({ action: 'commentSend', text }) 로 글만 넘어옵니다 — 실제 등록은 앱이 API 로.
 * 입력창은 보내는 동안 잠기고, 앱이 completeViewerComment({ ok }) 를 부르면 성공 시 비우고 내려가며 실패 시 글을 그대로 두고
 * message 를 빨갛게 보여 줍니다. 색은 뷰어 appearance(라이트/다크)를 따르고 iOS 키보드도 같은 모드로 뜸.
 */
export interface ViewerCommentInput {
  placeholder?: string
  /** 보내기 버튼 접근성 문구 */
  sendLabel?: string
  /** 최대 글자 수 (기본 1000) */
  maxLength?: number
  /**
   * 왼쪽 44 원형 사진 버튼. 누르면 onViewerAction({ action: 'commentPhoto' }) 만 옴 — 앱이 갤러리를 열어 1장 고른 뒤
   * setViewerCommentPhoto({ uri }) 로 돌려주면 입력칸 위에 72×72 미리보기(× 로 빼기 → 'commentPhotoRemove'). 사진이 있으면 글 없이도 보냄
   */
  photo?: { label?: string; removeLabel?: string }
  /** 색 (RN 댓글 입력창과 같게 앱 테마 값을 넘김) */
  theme?: ViewerCommentTheme
}

/** 뷰어 상단 소셜 아이콘의 상태 (updateViewerActions 로 바꿀 수 있음 — 넘긴 키만 바뀜) */
export interface ViewerActionsState {
  /** 좋아요 눌림 (하트 채움) */
  liked?: boolean
  /** 좋아요 수 (0 이면 숫자 숨김) */
  likeCount?: number
  /** 댓글 수 (0 이면 숫자 숨김) */
  commentCount?: number
  /** 책갈피 눌림 (아이콘 채움) */
  bookmarked?: boolean
}

/**
 * 뷰어 상단바 오른쪽의 소셜 액션 아이콘 세트 (피드 사진 뷰어용). 넘기면 [좋아요(하트·수)] [댓글(수)] [책갈피] 가
 * 저장·공유 아이콘 왼쪽에 그려지고, 누르면 onViewerAction 이벤트가 옵니다. 넘기지 않으면 예전과 같음.
 * - 좋아요: 누르는 즉시 네이티브가 하트를 토글하고(피드 카드와 같은 튀어 오르는 애니메이션·고리·점·가벼운 햅틱) 수를 ±1
 *   한 뒤 이벤트를 보냄. 앱은 서버 결과로 updateViewerActions({ liked, likeCount }) 를 불러 맞춤(실패하면 되돌림).
 * - 댓글: 이벤트만 보내고 뷰어는 그대로 (닫고 댓글로 갈지는 앱이 closeViewer 로 결정).
 * - 책갈피: 누르는 즉시 아이콘 토글 + 이벤트. 저장은 앱 몫.
 * 지원: iOS 뷰어, Android 는 useOverlayViewer 뷰어 (다른 Android 뷰어는 무시).
 */
export interface ViewerActions extends ViewerActionsState {
  /** 댓글 아이콘을 누르면 뷰어 위에 네이티브 입력창을 띄움 (설명은 ViewerCommentInput). 없으면 'comment' 이벤트만 */
  commentInput?: ViewerCommentInput
  /** 각 아이콘 표시 여부 (기본 true). 셋 다 false 면 아무것도 안 그림 */
  showLike?: boolean
  showComment?: boolean
  showBookmark?: boolean
  /** 좋아요를 누를 수 없게 (내 글) — 하트·수는 보이되 눌러도 반응 없음 */
  likeDisabled?: boolean
  /** 접근성 문구 (스크린 리더). 생략하면 영어 기본값 */
  likeLabel?: string
  commentLabel?: string
  bookmarkLabel?: string
}

/** onViewerAction 인자 */
export interface ViewerActionEvent {
  action: ViewerActionKind
  /** 누른 순간 보고 있던 페이지 */
  index: number
  /** 누른 뒤의(토글된) 상태 — like / bookmark 액션에만 */
  liked?: boolean
  likeCount?: number
  bookmarked?: boolean
  /** commentSend 에만 — 입력한 글 (앞뒤 공백 제거; 사진이 있으면 빈 글도 올 수 있음) */
  text?: string
  /** commentSend 에만 — setViewerCommentPhoto 로 넘겼던 사진 uri (없으면 생략) */
  photoUri?: string
}

/** completeViewerComment 인자 */
export interface ViewerCommentResult {
  ok: boolean
  /** 실패 때 입력창 위에 보여 줄 문구 (없으면 입력창만 다시 풀림) */
  message?: string
}

export interface ViewerOptions {
  images: string[]
  /** 상단바 오른쪽 소셜 액션 아이콘(좋아요·댓글·책갈피). 설명은 ViewerActions */
  actions?: ViewerActions
  /** actions 의 아이콘을 눌렀을 때 */
  onViewerAction?: (e: ViewerActionEvent) => void
  placeholderImages?: string[]
  /**
   * images 와 같은 순서의 로컬 캐시 파일 경로(절대 경로, file:// 없음). 원격 URL 사진에 대해:
   * 파일이 있으면 네트워크 없이 그 파일을 그리고, 없으면 내려받은 원본 바이트를 그 경로에 저장합니다.
   * (앱이 캐시를 한 곳에서 관리하기 위한 옵션 — 항목이 null/빈 문자열이면 해당 사진은 기존 방식)
   */
  cacheFiles?: (string | null)[]
  /**
   * images 와 같은 순서. 항목이 있으면 그 페이지는 동영상 (null/생략 = 사진) — cacheFiles 와 같은 "평행 배열".
   * 동영상 페이지에서 images[i] 는 포스터(썸네일) 이미지로 쓰입니다 (열기·닫기 애니메이션, 로딩 중 표시).
   * 지원: iOS 뷰어, Android 는 useOverlayViewer: true 일 때 (그 외 Android 뷰어는 포스터만 보임)
   */
  videos?: (ViewerVideo | null)[]
  initialIndex?: number
  themeColor?: string // Added themeColor for Android
  /**
   * 화면 모드. "system"(기본)은 기기 설정을 따르고, "light"/"dark" 는 강제합니다.
   * 생략하면 init / setDefaults 의 appearance 기본값을 씁니다.
   */
  appearance?: Appearance
  title?: string
  animationType?: 'slide' | 'fade' | 'zoom'
  closeAnimationType?: 'slide' | 'fade' | 'zoom'
  sourceRect?: SourceRect
  sourceBorderRadius?: number
  sourceBackgroundColor?: string
  sourceBorderCorners?: ('topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight')[]
  hideSourceImage?: boolean
  /**
   * 잘라내기 영역 (zoom 전용). 열림·닫힘 중 움직이는 사진과 hideSourceImage 가림 판이 이 사각형 안에서만 그려집니다.
   * sourceRect 와 같은 화면 좌표. 사진이 화면을 다 채우는 쪽으로 갈수록 잘림이 풀려, 뷰어 본체는 잘리지 않습니다.
   * sourceClipInsets 와 같이 주면 둘의 교집합. 생략 = 자르지 않음 (예전과 같음). updateSourceRect 로 바꿀 수 있음.
   */
  sourceClipRect?: SourceRect
  /** 잘라내기를 화면 가장자리 여백으로 (예: { top: 상단 바 높이, bottom: 탭 바 높이 }). 설명은 sourceClipRect 참조 */
  sourceClipInsets?: SourceClipInsets
  /**
   * 앱이 반투명 바 바로 아래 층에 둔 빈 뷰의 RN 태그(findNodeHandle). 열림·닫힘 동안 움직이는 사진과 원래 자리 가림 판의
   * 사본을 이 뷰 안에 그립니다 — 바의 흐림 너머로 사진이 움직이며 바 뒤로 들어가고 나오는 게 보임
   * (잘라내기만으로는 바 밑 부분이 안 보일 뿐). sourceClipRect/Insets 와 같이 씀. iOS + Android useOverlayViewer.
   * 뷰 조건: 화면 크기, 자식 없음, collapsable={false}, pointerEvents="none", 리스트보다 뒤·바보다 앞 순서로 렌더.
   * 자식이 있는 뷰를 넘기면 RN 의 자식 번호가 어긋나 앱이 죽을 수 있습니다.
   */
  underlayViewTag?: number
  onPageSelected?: (index: number) => void
  /**
   * 닫기 시작할 때. 1.2.1 부터 { currentIndex, videoPositions } 를 넘김 — 인자 없이 쓰던 코드도 그대로 동작.
   * (Android 는 useOverlayViewer 뷰어만 videoPositions, 다른 Android 뷰어는 인자 없음)
   */
  onViewerWillClose?: (e?: ViewerWillCloseEvent) => void
  /**
   * 상단바에 저장/공유/삭제 아이콘 3개를 표시할지 여부. 기본값 true.
   */
  showActionButtons?: boolean
  /**
   * 상단바 삭제(휴지통) 아이콘만 따로 숨김. 기본값 true. onImageDeleted 로 실제 삭제를 처리하지 않는 화면
   * (다른 사람 프로필 사진 등)에서는 false 로 — 눌러도 아무것도 지워지지 않는데 지울 수 있는 것처럼 보이지 않게.
   * showActionButtons 가 false 면 이 값과 상관없이 숨김.
   */
  showDeleteButton?: boolean
  /**
   * 상단바·하단바·동영상 조작 UI 를 숨긴 채로 엶. 기본값 false. 화면을 탭하면 보이고, 동영상 재생 중이면 3초 뒤 다시 숨김.
   * 숨긴 동안에도 동영상이 멈추면 ▶, 받는 중·로딩 중이면 로딩 표시는 보임. (Android 는 useOverlayViewer 뷰어에서만)
   */
  startWithUiHidden?: boolean
  /** Repeat videos and resume their position when revisiting a page. */
  loopVideos?: boolean
  /** 여러 장(묶음사진)일 때 저장 액션시트에 쓰는 문구들 - 기본값은 한국어. */
  saveAllText?: string
  saveOneText?: string
  shareAllText?: string
  shareOneText?: string
  actionCancelText?: string
  /**
   * 삭제 확인 알럿 문구 - 넘기지 않으면 languageCode(59개 언어 지원, 그 외 언어는 en 폴백)에
   * 맞춰 네이티브 쪽 기본 다국어 문구가 자동으로 적용됩니다.
   */
  deleteConfirmTitle?: string
  deleteConfirmMessage?: string
  /**
   * 여러 장(묶음사진)을 삭제할 때만 쓰이는 경고 문구 - "삭제하면 전체가 함께 삭제된다"는
   * 걸 미리 알려줍니다. deleteConfirmMessage를 넘기면 그게 항상 우선이고, 이건 아무 것도
   * 안 넘겼을 때 사진이 2장 이상일 경우에만 자동으로 붙습니다.
   */
  deleteConfirmGroupMessage?: string
  deleteButtonText?: string
  /**
   * patch405: 삭제 방식 선택지. 넘기면 삭제 확인 팝업에 "삭제" 버튼 하나 대신 이 항목들이
   * (위에서부터 순서대로) 표시되고, 고른 항목의 key 가 onImageDeleted 의 option 으로 전달됩니다.
   * 예) [{ key: 'everyone', label: '나와 상대에게서 삭제', destructive: true },
   *      { key: 'me', label: '나만 삭제', destructive: true }]
   * 넘기지 않으면 기존처럼 [취소] [삭제] 확인 팝업입니다(option 없음).
   */
  deleteOptions?: { key: string; label: string; destructive?: boolean }[]
  /**
   * 삭제 확인 알럿에서 사용자가 삭제를 눌렀을 때 호출됩니다. 네이티브는 실제 데이터를
   * 지우지 않고(뷰어는 그대로 닫힘) 이 콜백으로만 알리므로, 메시지/사진을 실제로
   * 지우는 처리는 RN 쪽에서 담당해야 합니다.
   */
  onImageDeleted?: (event: { index: number; url: string; option?: string }) => void
  /**
   * Android only. 열기 애니메이션이 완전히 끝난 시점에 한 번 호출됩니다.
   * 배경(호스트 화면) 스크롤 보정을 이 콜백 안에서 실행하면, 애니메이션 도중에 보정이
   * 끼어들어 보이지 않고 뷰어가 화면을 완전히 가린 상태에서 안전하게 적용할 수 있습니다.
   */
  onViewerOpened?: () => void
  openDuration?: number
  closeDuration?: number
  /**
   * Android only. When true, opens the viewer as a full-screen DialogFragment
   * instead of a separate Activity. Avoids RN host Activity pausing (onPause),
   * which otherwise makes AppState briefly report background and the underlying
   * RN UI temporarily uncontrollable while the viewer is open.
   *
   * Known limitation: the DialogFragment is still a separate Android Window on
   * top of the host Activity's Window. While it's fully shown, the host Window
   * can be treated as not-visible by the system and its own render traversals
   * (layout/draw) can be skipped, so background RN view changes (e.g. list
   * scroll correction) may not actually take effect on screen until the
   * DialogFragment closes. See useOverlayViewer for a fix.
   * Default: false (existing Activity-based viewer).
   */
  useDialogViewer?: boolean
  /**
   * Android only. When true, opens the viewer as a View added directly on top
   * of the host Activity's existing Window (no separate Activity or Dialog
   * Window at all). This fixes the DialogFragment limitation above: since
   * there's only one Window, background RN view changes made while the viewer
   * is open are reflected immediately (same render tree, same frame).
   * Also avoids any window-focus-change AppState blips entirely.
   * Trade-off: back-press handling, touch blocking, and system-bar insets are
   * managed manually rather than via Activity/DialogFragment lifecycle, so
   * this needs extra QA (rotation, back gesture, other overlays like keyboard).
   * If both useDialogViewer and useOverlayViewer are true, useOverlayViewer wins.
   * Default: false.
   */
  useOverlayViewer?: boolean
  /**
   * 1.3.0 — app extension for this viewer: inserted pages between photos and/or a view under the photos.
   * The module only calls the native code the host app registered under `key`
   * (iOS `ViewerExtensionRegistry.register`, Android `ViewerExtensionRegistry.register`) with `params`;
   * what those views are is up to the app. Omitted (or a key nobody registered) = the viewer behaves exactly as before.
   * Android: overlay viewer (`useOverlayViewer`) only.
   */
  viewerExtension?: ViewerExtension
}

/** See `ViewerOptions.viewerExtension` (1.3.0) */
export interface ViewerExtension {
  key: string
  params?: Record<string, unknown>
}

export interface SelectionChangeEvent {
  selectedCount: number
  maxSelection: number
}

export interface EditorOptions {
  uri: string // 편집할 이미지의 uri (originalUri)
  editedFileUri?: string // 이전에 편집한 이미지의 파일 경로
  themeColor?: string // 편집기 테마 컬러
  /**
   * 화면 모드. "system"(기본)은 기기 설정을 따르고, "light"/"dark" 는 강제합니다.
   * 생략하면 init / setDefaults 의 appearance 기본값을 씁니다.
   */
  appearance?: Appearance
  maxWidth?: number // 최대 width
  maxHeight?: number // 최대 height
  /** 편집 결과 사진의 썸네일도 함께 만들기 (크롭·그리기 반영된 결과 기준) */
  thumbnail?: ThumbnailOptions
  openDuration?: number
  closeDuration?: number
}

// MARK: - Media gallery (사진 모아보기)

/** 갤러리 항목. 썸네일은 파일 경로만 주고받습니다(base64 금지). */
export interface MediaGalleryItem {
  /** 고유 키 (예: "<seq>_<idx>") — 같은 id 가 다시 오면 무시 */
  id: string
  /** 함께 삭제되는 묶음 (예: "<seq>"). 생략 시 id */
  groupId?: string
  /** ms — 월 표시용 */
  timestamp?: number
  /** file:// 썸네일 (그리드·뷰어 플레이스홀더) */
  thumbUri?: string
  /** 원본 (http(s) 또는 file://) */
  imageUri: string
  /** 원본 캐시 경로 (openViewer 의 cacheFiles 와 같은 의미) */
  cacheFile?: string
  /** 삭제 메뉴 구성용 */
  isMine?: boolean
  width?: number
  height?: number
  /** 생략 = 'image'. 'video' 면 imageUri/thumbUri 는 포스터, 재생은 videoUri */
  mediaType?: 'image' | 'video'
  /** 동영상 원본 (http(s) 또는 file://) */
  videoUri?: string
  /** 동영상 캐시 경로 (ViewerVideo.cacheFile 과 같은 의미) */
  videoCacheFile?: string
  /** 초 — 그리드 칸의 "▶ 0:12" 배지 */
  duration?: number
}

export interface MediaGalleryDeleteOption {
  key: string
  label: string
  destructive?: boolean
}

/**
 * 기본 모양·색은 피커 갤러리(openGallery)와 같습니다. isDark 로 다크/라이트 세트를 고르고,
 * 아래 색은 넘긴 것만 덮어씁니다 (생략 권장 — 피커와 똑같이 보이게).
 */
export interface MediaGalleryTheme {
  /** 다크 모드 (생략 시 시스템 설정) */
  isDark: boolean
  /** 시트·칸 사이 배경 */
  screenBg?: string
  /** 사진 로딩 전 칸 색 */
  cellBg?: string
  /** 스켈레톤 */
  skeleton?: string
  titleColor?: string
  subTextColor?: string
}

export interface MediaGalleryViewerOptions {
  themeColor?: string
  deleteOptionsForMine?: MediaGalleryDeleteOption[]
  deleteOptionsForOthers?: MediaGalleryDeleteOption[]
  /** 뷰어 제목 = 사진 날짜 */
  titleFormat?: "date" | "none"
  /** 기존 openViewer 문구 옵션(saveAllText 등)도 그대로 전달 */
  [key: string]: any
}

export interface MediaGalleryItemDeletedEvent {
  galleryId: string
  id: string
  groupId: string
  /** 선택한 삭제 옵션 key */
  option: string
}

export interface MediaGalleryNeedPageEvent {
  galleryId: string
  cursor: string | null
}

export interface MediaGalleryGridSizeChangedEvent {
  galleryId: string
  /** 사용자가 고른 그리드 크기 */
  gridSize: MediaGalleryGridSize
}

export interface MediaGalleryClosedEvent {
  galleryId: string
}

/** 사진 모아보기 그리드 크기 — 한 줄에 3 / 4 / 5칸 */
export type MediaGalleryGridSize = "3x3" | "4x4" | "5x5"

export interface MediaGalleryOptions {
  /** 이벤트 구분용 (생략 시 자동 생성해서 반환) */
  galleryId?: string
  /** (A) 네이티브에 등록된 데이터 소스 이름 (예: 'tinodeChatPhotos', 데모: 'turboDemo') */
  dataSource?: string
  /** (A) 데이터 소스에 그대로 전달 (예: { topic }, 데모: { count: 10000 }) */
  dataSourceParams?: Record<string, any>
  /** (B) JS 공급 — 첫 페이지 */
  initialItems?: MediaGalleryItem[]
  /** (B) 더 있으면 true → 끝에 가까울 때 onNeedPage 호출 */
  hasMore?: boolean
  nextCursor?: string
  /** 상단 바 제목 */
  title: string
  /**
   * 기본 그리드 크기 (사용자가 아직 고른 적이 없을 때). 생략 시 "3x3" (피커와 동일).
   * - "3x3": 한 줄 3칸 / "4x4": 한 줄 4칸 / "5x5": 한 줄 5칸
   * 사용자는 열린 화면의 상단 바 그리드 버튼으로 언제든 바꿀 수 있고, 고른 크기는 기기에 저장되어
   * 다음에 열 때 이 옵션보다 우선합니다. columns 보다 우선합니다.
   */
  gridSize?: MediaGalleryGridSize
  /** @deprecated gridSize 를 쓰세요. 기본 한 줄 칸 수 (gridSize 가 있거나 사용자가 고른 값이 있으면 무시) */
  columns?: number
  /** 칸 사이 간격 pt/dp (기본: 피커와 동일) */
  spacing?: number
  theme?: Partial<MediaGalleryTheme>
  /**
   * 화면 모드. "system"(기본)은 기기 설정을 따르고, "light"/"dark" 는 강제합니다.
   * 생략하면 init / setDefaults 의 appearance 기본값을 씁니다.
   */
  appearance?: Appearance
  /** 월 표시 로케일 */
  languageCode?: LanguageCode
  emptyTitle?: string
  emptySubtitle?: string
  /** 상단 오른쪽 개수, 더 있으면 more 형식 ("{count}" 치환, 기본 "{count}+") */
  countFormat?: { more: string }
  /** 사진을 누르면 그 칸에서 줌으로 열리는 뷰어 설정 (닫으면 지금 보던 사진의 칸으로 돌아감) */
  viewer?: MediaGalleryViewerOptions
  /** 뷰어에서 삭제를 고르면 호출. 모듈은 그 groupId 묶음을 화면에서 이미 지운 상태 — 실제 삭제는 앱이 처리 */
  onItemDeleted?: (event: MediaGalleryItemDeletedEvent) => void
  /** (B) 다음 페이지 요청 → appendGalleryItems 로 응답 */
  onNeedPage?: (event: MediaGalleryNeedPageEvent) => void
  onClosed?: (event: MediaGalleryClosedEvent) => void
  /** 사용자가 상단 바 그리드 버튼으로 크기를 바꿨을 때 (모듈이 이미 기기에 저장함 — 앱이 따로 저장하려면 사용) */
  onGridSizeChanged?: (event: MediaGalleryGridSizeChangedEvent) => void
}

export interface MediaGalleryAppendPayload {
  galleryId: string
  items: MediaGalleryItem[]
  nextCursor?: string
  hasMore: boolean
}

export interface MediaGalleryRemovePayload {
  galleryId: string
  groupIds: string[]
}

/**
 * AI 기능 (갤러리의 AI 생성 · 편집 화면의 AI 편집) 설정과 잔액. `AttachmentKit.setAIConfig` 로 넘기며, 넘긴 값만 바뀝니다.
 * 앱 서버가 진짜 장부이고 모듈은 화면 표시·사용 가능 판단용 사본을 들고 있습니다.
 * 사용 순서: 구독자의 남은 무료 횟수(freeCount, 예: 월 30회) → 포인트(points, 1회 costPerUse) → 모자라면 충전 안내(onAIChargeRequired).
 * 성공한 요청만 차감되고(실패·취소·안전 차단은 무료), 차감할 때마다 onAIUsage 가 옵니다.
 */
export interface AIConfig {
  /** AI 기능 on/off. 기본 false — 꺼져 있으면 갤러리·편집 화면에 AI 버튼이 보이지 않음 */
  enabled?: boolean
  /** 현재 포인트 */
  points?: number
  /** 구독자의 남은 무료 횟수 (예: 월 30회 중 남은 것 — 기간·횟수는 앱/서버가 정함). 0 보다 크면 포인트보다 먼저 씀 */
  freeCount?: number
  /** 1회 차감 포인트. 0 이면 과금 없음 (무제한) */
  costPerUse?: number
  /** 화질 옵션 "고화질(1K)" 1회 차감 포인트. 생략/null 이면 costPerUse */
  highQualityCost?: number | null
  /** 운영: 앱 서버(프록시) 주소. 모듈이 Gemini generateContent 본문을 이 주소로 보내고 서버가 키를 붙여 전달 (헤더 X-AI-Model = 모델 이름) */
  endpoint?: string | null
  /** endpoint 로 보낼 때 붙일 헤더 (예: { Authorization: "Bearer …" }) */
  headers?: Record<string, string>
  /** 테스트 전용 Gemini 키 (앱에 넣어 배포하지 말 것). endpoint 가 있으면 무시 */
  apiKey?: string | null
}

/** AI 를 한 번 성공적으로 썼을 때 (서버에 차감을 반영하는 데 사용) */
export interface AIUsageEvent {
  /** "generate" = 갤러리 AI 생성, "edit" = 편집 화면 AI 편집 */
  kind: "generate" | "edit"
  /** 무료 횟수를 썼으면 true (이때 pointsDeducted = 0) */
  usedFreeCount: boolean
  /** 이번에 차감한 포인트 */
  pointsDeducted: number
  /** 고화질(1K)로 만들었는지 */
  highQuality: boolean
  /** 차감 후 모듈이 들고 있는 값 */
  points: number
  freeCount: number
}

/** 포인트가 모자라 사용자가 '충전하기'를 눌렀을 때 (모듈은 AI 화면을 닫음 → 앱이 충전 화면으로 안내) */
export interface AIChargeRequiredEvent {
  kind: "generate" | "edit"
  /** 1회에 필요한 포인트 */
  required: number
  points: number
  freeCount: number
}
