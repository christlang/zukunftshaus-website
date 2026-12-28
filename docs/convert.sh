#!/bin/sh

pandoc "2026_08_29 Zukunftshaus Karlsruhe-Bewerbung-Optionsphase.docx" -o 2026_08_29_Zukunftshaus_Karlsruhe-Bewerbung-Optionsphase.adoc
pandoc "2026_12_21_Interview_mit_Frank.docx" -o 2026_12_21_Interview_mit_Frank.adoc
cwebp -q 80 -metadata none -resize 600 0 2026_12_21_Interview_mit_Frank.png -o ../site/images/interview_frank.webp