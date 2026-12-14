# Qui raconte les mythes et les légendes à l'ère de l'IA ?

Mon projet de scrollytelling sur mobile, à partir de l'article de Jade Lefeuvre paru dans *Fisheye Immersive* le 25 septembre 2026.
Atelier de projet - 2e année Web - ICAN Paris - 2026-2027 - Arnaud Sahat.

Version de la soutenance, 15/12/2026.

## Mes intentions

L'article présente trois artistes qui utilisent l'IA pour faire évoluer des mythes : Hanna Inaiáh avec la Cuca, Interspecifics avec un volcan inventé, Popocaotchtli, et Moisés Horta Valenzuela avec l'idée de métamorphose.

Je ne voulais pas juste faire défiler le texte. Je voulais que le scroll raconte ces transformations.

- **Le fil** : une ligne qui ondule et relie tout le récit, comme une histoire qui passe de bouche en bouche. Elle se dessine au fur et à mesure qu'on lit.
- **Deux voix** : une typo sans serif (Lazzer) pour la machine et le présent, une typo en italique (Reckless Neue) pour le récit et la mémoire.
- **Deux ambiances** : le fond passe du noir au crème pendant qu'on descend, un peu comme de l'encre qui se pose sur du papier.

## Ce qui se passe quand on scrolle

| Écran | Ce qui se passe | Outil |
|---|---|---|
| En haut de l'écran | une barre montre où on en est, avec le nom de la partie et un compteur. Elle n'apparaît pas sur la couverture et se cache pendant les grandes scènes | ScrollTrigger |
| Le fil | une seule ligne du début à la fin. Elle passe sous les images, disparaît dans le volcan et en ressort couleur lave | SVG + ScrollTrigger |
| 01 Couverture | les mots du titre arrivent dans tous les sens puis se mettent en place. Une petite flèche en bas invite à descendre | GSAP |
| 02 Introduction | les noms des trois artistes restent à l'écran et s'allument un par un, pendant que le texte passe par-dessus | ScrollTrigger |
| 03 La Cuca | l'image de la Cuca d'origine, sombre, prend tout l'écran et les mots qui font peur tremblent. En scrollant, l'image se retourne et montre la Cuca d'Inaiáh, douce et colorée, avec les mots doux soulignés en rose. Ensuite on voit les deux côte à côte | GSAP ScrollTrigger + AOS |
| 04 Le volcan | une fumée cache le volcan. En scrollant, elle se dissipe, le cratère s'allume et la lave coule jusqu'à la partie suivante | ScrollTrigger + canvas + SVG |
| 05 Métamorphose | une forme au trait reste à l’écran et passe du rond au triangle, au carré, puis redevient ronde | ScrollTrigger |
| 06 Conclusion | les œuvres se multiplient autour de la phrase « L'IA n'est pas une mémoire culturelle neutre », puis se brouillent quand le texte parle des biais | ScrollTrigger |

Si le téléphone est réglé sur « réduire les animations », je garde tout ce qui suit le scroll parce que c'est ça qui raconte l'histoire. Par contre je coupe les effets en plus : le titre qui s'assemble, la fumée qui bouge toute seule, le tremblement du volcan, les cendres et les apparitions.

## Pensé pour le téléphone

Le site est fait pour être lu sur mobile. Il s'adapte à l'écran du téléphone, et sur ordinateur il reste une colonne de la même taille.

## Côté technique

- HTML, CSS et JavaScript, sans framework.
- Les librairies vues en cours, GSAP 3.12.5 avec ScrollTrigger et AOS 2.3.4, sont directement dans le projet pour ne pas dépendre d'un lien extérieur.
- Le dessin du volcan est dans un fichier à part. Il faut donc ouvrir le site en ligne, il ne marche pas en double-cliquant sur le fichier.

## Limites

- Le mot « mythes » ne devient pas encore une onde sur la couverture.
- Pas de vidéo pilotée par le scroll (ScrollyVideo) pour l’instant.
- La Cuca d’origine est une image d’Inaiáh passée en noir et blanc, pas une vraie Cuca traditionnelle.

## Crédits

- Texte : Jade Lefeuvre, « Qui raconte les mythes et les légendes à l'ère de l'intelligence artificielle ? », Fisheye Immersive, 2026.
- Images : The Cuca © Hanna Inaiáh - Volcanic Studies © Interspecifics. Utilisées dans un cadre pédagogique.
- Typos : Lazzer et Reckless Neue en versions d'essai, pour un projet étudiant sans usage commercial.
