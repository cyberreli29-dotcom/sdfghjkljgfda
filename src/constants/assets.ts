import type { AvatarConfig, MascotMood } from '../types';

export const MASCOT_IMAGES: Record<MascotMood, string> = {
  happy: '/assets/mascot/happy.png',
  excited: '/assets/mascot/excited.png',
  worried: '/assets/mascot/worried.png',
  thinking: '/assets/mascot/thinking.png',
  neutral: '/assets/mascot/neutral.png',
  angry: '/assets/mascot/angry.png',
  shy: '/assets/mascot/shy.png',
};

export const BASE_BUST_IMAGE =
  '/assets/aistudio/Cartoon_bust_2D_frontal_view_fdedc717_66b5567b.jpg';

export const ADMIN_PORTRAIT_ID = 'admin_cyber_custom';

export const ADMIN_PORTRAIT_IMAGE =
  '/assets/aistudio/Character_creation_request_for_a__7dd5e7b6_2K_7164b938.jpg';

export const ANATOMIE_PORTRAIT_ID = 'anatomie_teacher_custom';

export const ANATOMIE_PORTRAIT_IMAGE =
  '/assets/aistudio/mach_die_augen_beide_offen_9467389d_533c20a9.jpg';

export interface AvatarPartOption {
  id: string;
  label: string;
  src: string;
}

export const AVATAR_OUTFITS: AvatarPartOption[] = [
  { id: 'white_tee', label: 'Weißes Shirt', src: '/assets/aistudio/Bust_wearing_white_t-shirt_5785e484_cd948342.jpg' },
  { id: 'striped', label: 'Streifen-Shirt', src: '/assets/aistudio/Bust_wearing_striped_shirt_6394373b_54cf1ea0.jpg' },
  { id: 'red_blazer', label: 'Roter Blazer', src: '/assets/aistudio/Bust_wearing_red_blazer_0be9a9ba_5c557b6d.jpg' },
  { id: 'black_vneck', label: 'Schwarzes V-Neck', src: '/assets/aistudio/Bust_wearing_black_sweater_5a0570fb_a026227c.jpg' },
  { id: 'blue_shirt', label: 'Blaues Hemd', src: '/assets/aistudio/Bust_wearing_blue_blouse_2bc4c4ef_24cc31dc.jpg' },
  { id: 'cardigan', label: 'Strickjacke', src: '/assets/aistudio/Bust_wearing_knit_cardigan_e905da0a_1d87e411.jpg' },
  { id: 'green_top', label: 'Grünes Top', src: '/assets/aistudio/Bust_wearing_green_top_73a00c5d_db0b881e.jpg' },
  { id: 'leather_jacket', label: 'Lederjacke', src: '/assets/aistudio/Bust_wearing_leather_jacket_f1f61a03_22dcb01c.jpg' },
  { id: 'denim_jacket', label: 'Jeansjacke', src: '/assets/aistudio/Cartoon_bust_wearing_denim_jacket_d8da6322_08beeda9.jpg' },
  { id: 'white_shirt', label: 'Weißes Hemd', src: '/assets/aistudio/Bust_wearing_white_shirt_08e05bd6_4f40157c.jpg' },
  { id: 'yellow_top', label: 'Gelbes Top', src: '/assets/aistudio/Bust_wearing_yellow_sundress_50c31208_3ce7f958.jpg' },
  { id: 'gray_zip', label: 'Graue Zip-Jacke', src: '/assets/aistudio/Bust_wearing_grey_sweatshirt_6f536c81_a275c838.jpg' },
];

export const AVATAR_HAIRS: AvatarPartOption[] = [
  { id: 'none', label: 'Keine Haare', src: BASE_BUST_IMAGE },
  { id: 'blonde_wavy', label: 'Blonde Wellen', src: '/assets/aistudio/Bust_wearing_wavy_beach_hair_227acbc2_40c9f0d9.jpg' },
  { id: 'brown_undercut', label: 'Undercut', src: '/assets/aistudio/Bust_wearing_undercut_hairstyle_ef01c9b0_d3e18e31.jpg' },
  { id: 'brown_buns', label: 'Space Buns', src: '/assets/aistudio/Bust_wearing_space_buns_hairstyle_9cf69f14_eb14a813.jpg' },
  { id: 'brown_long', label: 'Lange Haare', src: '/assets/aistudio/Bust_wearing_long_straight_hair_cfec206e_ffc9585c.jpg' },
  { id: 'brown_braid', label: 'Seitenzopf', src: '/assets/aistudio/Bust_wearing_braided_plait_hairs__c605e752_71b9ef51.jpg' },
  { id: 'brown_messybun', label: 'Messy Bun', src: '/assets/aistudio/Bust_wearing_top_knot_bun_9aeb6430_75ff0c85.jpg' },
  { id: 'brown_lowbun', label: 'Tiefer Dutt', src: '/assets/aistudio/Bust_wearing_low_chignon_hairstyle_a2a8e099_f340628a.jpg' },
  { id: 'brown_bob', label: 'Bob mit Pony', src: '/assets/aistudio/Bust_wearing_bob_hairstyle_0b8ff562_1b49557c.jpg' },
  { id: 'brown_short', label: 'Kurze Haare', src: '/assets/aistudio/Bust_wearing_pixie_cut_hairstyle_de8ef1f7_56e43051.jpg' },
  { id: 'afro', label: 'Afro', src: '/assets/aistudio/Bust_wearing_curly_afro_hairstyle_8e71dc8e_5860d3f9.jpg' },
  { id: 'ponytail', label: 'Pferdeschwanz', src: '/assets/aistudio/Bust_wearing_high_ponytail_hairs__6e1ab895_0fa66644.jpg' },
  { id: 'mohawk', label: 'Bunter Irokese', src: '/assets/aistudio/Bust_wearing_spiky_punk_mohawk_3cd64a12_9d4031ad.jpg' },
];

export const AVATAR_EYES: AvatarPartOption[] = [
  { id: 'normal', label: 'Normal', src: '/assets/aistudio/Bust_with_neutral_open_eyes_176e272b_6151a694.jpg' },
  { id: 'sparkle', label: 'Glitzeraugen', src: '/assets/aistudio/Bust_with_puppy_eyes_a6893109_8ebc1ee4.jpg' },
  { id: 'starry', label: 'Sternchen', src: '/assets/aistudio/Bust_with_starry_excited_eyes_2f0cb0f1_61d0ca9f.jpg' },
  { id: 'wink', label: 'Zwinkern', src: '/assets/aistudio/Bust_winking_one_eye_c24b580b_b0c69645.jpg' },
  { id: 'happy_arch', label: 'Fröhlich', src: '/assets/aistudio/Smiling_bust_cartoon_2D_frontal_86859bb4_6237f89d.jpg' },
  { id: 'sideeye', label: 'Seitenblick', src: '/assets/aistudio/Bust_giving_side-eye_glance_ad7ae927_ac818f2c.jpg' },
  { id: 'skeptic', label: 'Skeptisch', src: '/assets/aistudio/Bust_with_suspicious_squinting_eyes_97560c5d_c8b9313e.jpg' },
  { id: 'eyeroll', label: 'Augenverdrehen', src: '/assets/aistudio/Bust_rolling_eyes_upward_1ce033a0_fdd4bd7b.jpg' },
  { id: 'tired', label: 'Müde', src: '/assets/aistudio/Bust_with_sleepy_eyes_233de335_a36ca4ac.jpg' },
  { id: 'spiral', label: 'Hypno-Spirale', src: '/assets/aistudio/Bust_with_spiral_eyes_8fb1765d_85079ab2.jpg' },
  { id: 'shocked', label: 'Schockiert', src: '/assets/aistudio/Bust_with_wide_eyes_d5d3041e_af951afa.jpg' },
  { id: 'angry', label: 'Wütend', src: '/assets/aistudio/Bust_with_angry_expression_030db7e1_be480276.jpg' },
];

export const AVATAR_MOUTHS: AvatarPartOption[] = [
  { id: 'neutral', label: 'Neutral', src: BASE_BUST_IMAGE },
  { id: 'smile_open', label: 'Breit Lachen', src: '/assets/aistudio/Laughing_bust_2D_frontal_view_e630838a_d92fe5c8.jpg' },
  { id: 'smirk', label: 'Grinsen', src: '/assets/aistudio/Bust_with_playful_smirk_2f10577b_e85f9a18.jpg' },
  { id: 'cheeky', label: 'Zunge raus', src: '/assets/aistudio/Bust_sticking_out_tongue_f762d1cf_a61f19b3.jpg' },
  { id: 'pout', label: 'Schmollmund', src: '/assets/aistudio/Bust_with_pouting_lips_c7e6c560_ff4282bd.jpg' },
  { id: 'wow', label: 'Erstaunt (O)', src: '/assets/aistudio/Cartoon_bust_with_open_mouth_89603efe_40945c07.jpg' },
  { id: 'whistle', label: 'Pfeifen', src: '/assets/aistudio/Bust_whistling_frontal_view_9579938e_94b9511e.jpg' },
  { id: 'nervous', label: 'Lippenbiss', src: '/assets/aistudio/Bust_biting_lower_lip_7f01b3f0_ccfb17ff.jpg' },
  { id: 'sad', label: 'Traurig', src: '/assets/aistudio/Bust_with_sad_frown_b030e4ae_bc0d164b.jpg' },
  { id: 'angry_teeth', label: 'Zähne zeigen', src: '/assets/aistudio/Bust_with_gritted_teeth_b9143b74_ae588b6b.jpg' },
  { id: 'wavy', label: 'Skeptisch', src: '/assets/aistudio/Bust_with_skeptical_wavy_mouth_818777fd_47e672f2.jpg' },
  { id: 'flat', label: 'Lächeln', src: '/assets/aistudio/Bust_smiling_with_teeth_1395f733_257ac822.jpg' },
];

export const DEFAULT_AVATAR: AvatarConfig = {
  avatarMode: 'custom',
  avatarOutfit: 'white_tee',
  avatarHair: 'none',
  avatarEyes: 'normal',
  avatarMouth: 'neutral',
  avatarPortraitId: 'portrait_smile',
};
