%--------------------------------------------------------------------------
% CTU-DEE-thesis-Temp.cls — Cebu Technological University DEE Thesis Template Class
%--------------------------------------------------------------------------

\NeedsTeXFormat{LaTeX2e}
\ProvidesClass{CTU-DEE-thesis-Temp}

%--------------------------------------------------------------------------
% Font Size
%--------------------------------------------------------------------------
\newcommand\@thesisptsize{12pt}
\DeclareOption{12pt}{\renewcommand\@thesisptsize{12pt}}
\DeclareOption{11pt}{\renewcommand\@thesisptsize{11pt}}
\DeclareOption{10pt}{\renewcommand\@thesisptsize{10pt}}
\ProcessOptions

\LoadClass[\@thesisptsize,A4paper,oneside]{book}

%--------------------------------------------------------------------------
% Page Setup
%--------------------------------------------------------------------------
\pagestyle{plain}
\setlength{\voffset}{-1in}
\setlength{\marginparsep}{0in}
\setlength{\marginparwidth}{0in}
\setlength{\marginparpush}{0in}
\setlength{\parindent}{0.75cm}
\setlength{\hoffset}{-1in}
\setlength{\oddsidemargin}{3.8cm}
\setlength{\evensidemargin}{3.8cm}
\setlength{\textwidth}{15.25cm}
\setlength{\topmargin}{2.54cm}
\setlength{\textheight}{20.32cm}
\renewcommand{\baselinestretch}{1.7}

%--------------------------------------------------------------------------
% Blind Folio Pagestyle (no visible page number but counter active)
%--------------------------------------------------------------------------
\makeatletter
\def\ps@blind{
  \let\@oddhead\@empty
  \let\@evenhead\@empty
  \let\@oddfoot\@empty
  \let\@evenfoot\@empty
}
\makeatother

%--------------------------------------------------------------------------
% Chapter & Appendix Title Formatting — all caps, centered, single-spaced
%--------------------------------------------------------------------------
\usepackage{setspace}
\makeatletter
\def\@makechapterhead#1{%
  \thispagestyle{blind}%
  \vspace*{2.0ex}%
  \begingroup
    \setstretch{1.0}
    \centering
    \normalfont\normalsize\bfseries
    \ifnum \value{chapter}>0
      \MakeUppercase{\@chapapp\ \thechapter}%
      \par
      \vspace{1ex}%
    \fi
    \MakeUppercase{#1}\par
  \endgroup
  \vspace{2.0ex}%
}
\def\@makeschapterhead#1{%
  \thispagestyle{blind}%
  \vspace*{2.0ex}%
  \begingroup
    \setstretch{1.0}
    \centering
    \normalfont\normalsize\bfseries
    \MakeUppercase{#1}\par
  \endgroup
  \vspace{2.0ex}%
}
\makeatother

%--------------------------------------------------------------------------
% Proper Appendix Handling: set \@chapapp and chapter number format
%--------------------------------------------------------------------------
\makeatletter
\renewcommand\appendix{%
  \par
  \setcounter{chapter}{0}%
  \setcounter{section}{0}%
  \gdef\@chapapp{\appendixname}%
  \renewcommand\thechapter{\Alph{chapter}}%
}
\makeatother

%--------------------------------------------------------------------------
% Section and Subsection Formatting — same size as body text
%--------------------------------------------------------------------------
\makeatletter
\renewcommand\section{\@startsection {section}{1}{\z@}%
  {1.5ex plus 0.5ex minus .2ex}%
  {1ex plus .2ex}%
  {\normalfont\normalsize\bfseries}}

\renewcommand\subsection{\@startsection {subsection}{2}{\z@}%
  {1.5ex plus 0.5ex minus .2ex}%
  {1ex plus .2ex}%
  {\normalfont\normalsize\bfseries}}
\makeatother

%--------------------------------------------------------------------------
% TOC, LOF, LOT Custom Titles — with blind folio
%--------------------------------------------------------------------------
\makeatletter
\renewcommand\tableofcontents{%
  \if@twocolumn\@restonecoltrue\onecolumn\else\@restonecolfalse\fi
  \chapter*{\contentsname\@mkboth{\contentsname}{\contentsname}}%
  \thispagestyle{blind}%
  \@starttoc{toc}%
  \if@restonecol\twocolumn\fi
}

\renewcommand\listoffigures{%
  \if@twocolumn\@restonecoltrue\onecolumn\else\@restonecolfalse\fi
  \chapter*{\listfigurename\@mkboth{\listfigurename}{\listfigurename}}%
  \thispagestyle{blind}%
  \@starttoc{lof}%
  \if@restonecol\twocolumn\fi
}

\renewcommand\listoftables{%
  \if@twocolumn\@restonecoltrue\onecolumn\else\@restonecolfalse\fi
  \chapter*{\listtablename\@mkboth{\listtablename}{\listtablename}}%
  \thispagestyle{blind}%
  \@starttoc{lot}%
  \if@restonecol\twocolumn\fi
}
\makeatother

%--------------------------------------------------------------------------
% Bibliography Formatting (BibLaTeX via Biber)
%--------------------------------------------------------------------------
\usepackage[style=ieee,backend=biber]{biblatex}

\DeclareFieldFormat{url}{\url{#1}}
\DeclareFieldFormat[article]{pages}{#1}
\DeclareFieldFormat[inproceedings]{pages}{\lowercase{pp.}#1}
\DeclareFieldFormat[incollection]{pages}{\lowercase{pp.}#1}
\DeclareFieldFormat[article]{volume}{\mkbibbold{#1}}
\DeclareFieldFormat[article]{number}{\mkbibparens{#1}}
\DeclareFieldFormat[article]{title}{\MakeCapital{#1}}
\DeclareFieldFormat[article]{url}{}
\DeclareFieldFormat[book]{url}{}
\DeclareFieldFormat[inbook]{url}{}
\DeclareFieldFormat[incollection]{url}{}
\DeclareFieldFormat[inproceedings]{url}{}
\DeclareFieldFormat[inproceedings]{title}{#1}
\DeclareFieldFormat{shorthandwidth}{#1}

\usepackage{xpatch}
\xpatchbibmacro{volume+number+eid}{\setunit*{\adddot}}{}{}{}

\renewbibmacro{in:}{%
  \ifentrytype{article}{}{%
  \printtext{\bibstring{in}\intitlepunct}}}

\AtEveryBibitem{\clearfield{month}}
\AtEveryCitekey{\clearfield{month}}

%--------------------------------------------------------------------------
% End of Class
%--------------------------------------------------------------------------



% %--------------------------------------------------------------------------
% % CTU-DEE-thesis-Temp.cls — Cebu Technological University DEE Thesis Template Class
% %--------------------------------------------------------------------------

% \NeedsTeXFormat{LaTeX2e}
% \ProvidesClass{CTU-DEE-thesis-Temp}

% %--------------------------------------------------------------------------
% % Font Size
% %--------------------------------------------------------------------------
% \newcommand\@thesisptsize{12pt}
% \DeclareOption{12pt}{\renewcommand\@thesisptsize{12pt}}
% \DeclareOption{11pt}{\renewcommand\@thesisptsize{11pt}}
% \DeclareOption{10pt}{\renewcommand\@thesisptsize{10pt}}
% \ProcessOptions

% \LoadClass[\@thesisptsize,A4paper,oneside]{book}

% %--------------------------------------------------------------------------
% % Page Setup
% %--------------------------------------------------------------------------
% \pagestyle{plain}
% \setlength{\voffset}{-1in}
% \setlength{\marginparsep}{0in}
% \setlength{\marginparwidth}{0in}
% \setlength{\marginparpush}{0in}
% \setlength{\parindent}{0.75cm}
% \setlength{\hoffset}{-1in}
% \setlength{\oddsidemargin}{3.8cm}
% \setlength{\evensidemargin}{3.8cm}
% \setlength{\textwidth}{15.25cm}
% \setlength{\topmargin}{2.54cm}
% \setlength{\textheight}{20.32cm}
% \renewcommand{\baselinestretch}{1.7}

% %--------------------------------------------------------------------------
% % Blind Folio Pagestyle (no printed page number but counter increments)
% %--------------------------------------------------------------------------
% \makeatletter
% \def\ps@blind{
%   \let\@oddhead\@empty
%   \let\@evenhead\@empty
%   \let\@oddfoot\@empty
%   \let\@evenfoot\@empty
% }
% \makeatother

% %--------------------------------------------------------------------------
% % Chapter Title Formatting — centered, all caps, single-spaced, CHAPTER N / APPENDIX A
% %--------------------------------------------------------------------------
% \usepackage{setspace}
% \makeatletter
% \def\@makechapterhead#1{%
%   \thispagestyle{blind}%
%   \vspace*{2.0ex}%
%   \begingroup
%     \setstretch{1.0}% single spacing
%     \centering
%     \normalfont\normalsize\bfseries
%     \ifnum \value{chapter}>0
%       \ifx\@chapapp\appendixname
%         \MakeUppercase{Appendix\ \thechapter}%
%       \else
%         \MakeUppercase{Chapter\ \thechapter}%
%       \fi
%       \par
%       \vspace{1ex}%
%     \fi
%     \MakeUppercase{#1}\par
%   \endgroup
%   \vspace{2.0ex}%
% }

% \def\@makeschapterhead#1{%
%   \thispagestyle{blind}%
%   \vspace*{2.0ex}%
%   \begingroup
%     \setstretch{1.0}% single spacing
%     \centering
%     \normalfont\normalsize\bfseries
%     \MakeUppercase{#1}\par
%   \endgroup
%   \vspace{2.0ex}%
% }
% \makeatother

% %--------------------------------------------------------------------------
% % Section and Subsection Formatting — same size as body text
% %--------------------------------------------------------------------------
% \makeatletter
% \renewcommand\section{\@startsection {section}{1}{\z@}%
%   {1.5ex plus 0.5ex minus .2ex}%
%   {1ex plus .2ex}%
%   {\normalfont\normalsize\bfseries}}

% \renewcommand\subsection{\@startsection {subsection}{2}{\z@}%
%   {1.5ex plus 0.5ex minus .2ex}%
%   {1ex plus .2ex}%
%   {\normalfont\normalsize\bfseries}}
% \makeatother

% %--------------------------------------------------------------------------
% % TOC, LOF, LOT Custom Titles — with blind folio
% %--------------------------------------------------------------------------
% \makeatletter
% \renewcommand\tableofcontents{%
%   \if@twocolumn\@restonecoltrue\onecolumn\else\@restonecolfalse\fi
%   \chapter*{\contentsname\@mkboth{\contentsname}{\contentsname}}%
%   \thispagestyle{blind}%
%   \@starttoc{toc}%
%   \if@restonecol\twocolumn\fi
% }

% \renewcommand\listoffigures{%
%   \if@twocolumn\@restonecoltrue\onecolumn\else\@restonecolfalse\fi
%   \chapter*{\listfigurename\@mkboth{\listfigurename}{\listfigurename}}%
%   \thispagestyle{blind}%
%   \@starttoc{lof}%
%   \if@restonecol\twocolumn\fi
% }

% \renewcommand\listoftables{%
%   \if@twocolumn\@restonecoltrue\onecolumn\else\@restonecolfalse\fi
%   \chapter*{\listtablename\@mkboth{\listtablename}{\listtablename}}%
%   \thispagestyle{blind}%
%   \@starttoc{lot}%
%   \if@restonecol\twocolumn\fi
% }
% \makeatother

% %--------------------------------------------------------------------------
% % Bibliography Formatting (BibLaTeX via Biber)
% %--------------------------------------------------------------------------
% \usepackage[style=ieee,backend=biber]{biblatex}

% \DeclareFieldFormat{url}{\url{#1}}
% \DeclareFieldFormat[article]{pages}{#1}
% \DeclareFieldFormat[inproceedings]{pages}{\lowercase{pp.}#1}
% \DeclareFieldFormat[incollection]{pages}{\lowercase{pp.}#1}
% \DeclareFieldFormat[article]{volume}{\mkbibbold{#1}}
% \DeclareFieldFormat[article]{number}{\mkbibparens{#1}}
% \DeclareFieldFormat[article]{title}{\MakeCapital{#1}}
% \DeclareFieldFormat[article]{url}{}
% \DeclareFieldFormat[book]{url}{}
% \DeclareFieldFormat[inbook]{url}{}
% \DeclareFieldFormat[incollection]{url}{}
% \DeclareFieldFormat[inproceedings]{url}{}
% \DeclareFieldFormat[inproceedings]{title}{#1}
% \DeclareFieldFormat{shorthandwidth}{#1}

% \usepackage{xpatch}
% \xpatchbibmacro{volume+number+eid}{\setunit*{\adddot}}{}{}{}

% \renewbibmacro{in:}{%
%   \ifentrytype{article}{}{%
%   \printtext{\bibstring{in}\intitlepunct}}}

% \AtEveryBibitem{\clearfield{month}}
% \AtEveryCitekey{\clearfield{month}}

% % Traditional bibliography if needed
% \def\thebibliography#1{\chapter*{\bibname\@mkboth
%   {\bibname}{\bibname}}%
%   \addcontentsline{toc}{chapter}{\bibname}%
%   \list{\@biblabel{\arabic{enumiv}}}{\settowidth\labelwidth{\@biblabel{#1}}%
%   \leftmargin\labelwidth
%   \advance\leftmargin\labelsep
%   \usecounter{enumiv}%
%   \let\p@enumiv\@empty
%   \def\theenumiv{\arabic{enumiv}}}%
%   \def\newblock{\hskip .11em plus .33em minus .07em}%
%   \sloppy\clubpenalty4000\widowpenalty4000
%   \sfcode`\.=\@m}

% \def\endthebibliography{%
%   \def\@noitemerr{\@warning{Empty `thebibliography' environment}}%
%   \endlist}

% %--------------------------------------------------------------------------
% % End of Class
% %--------------------------------------------------------------------------



% %--------------------------------------------------------------------------
% % This 'UPD-CoE-Thesis-Template.cls' class sets the format of the thesis 
% % template. To use it, instantiate \documentclass{UPD-CoE-Thesis-Template}
% % in 'UPD-CoE-Thesis-Template.tex' file. The file 'format.tex' file needs 
% % to be supplied, which defines the packages needed.
% %--------------------------------------------------------------------------

% \NeedsTeXFormat{LaTeX2e}
% \ProvidesClass{CTU-DEE-thesis-Temp}

% %--------------------------------------------------------------------------
% % Font Size
% %--------------------------------------------------------------------------
% \newcommand\@thesisptsize{12pt}
% \DeclareOption{12pt}{\renewcommand\@thesisptsize{12pt}}
% \DeclareOption{11pt}{\renewcommand\@thesisptsize{11pt}}
% \DeclareOption{10pt}{\renewcommand\@thesisptsize{10pt}}

% \ProcessOptions

% \LoadClass[\@thesisptsize,A4paper,oneside]{book}

% \pagestyle{plain}

% %--------------------------------------------------------------------------
% % Page Setup
% %--------------------------------------------------------------------------

% % Note: Based on National Graduate School of Engineering Thesis Guidelines
% %Update based on Cebu Technological University Guidelines
% \setlength{\voffset}{-1in}  
% \setlength{\marginparsep}{0in}  
% \setlength{\marginparwidth}{0in}  
% \setlength{\marginparpush}{0in} 
% \setlength{\parindent}{0.75cm} 
% \setlength{\hoffset}{-1in}  
% \setlength{\oddsidemargin}{3.8cm}  
% \setlength{\evensidemargin}{3.8cm} 
% \setlength{\textwidth}{15.25cm}
% \setlength{\topmargin}{2.54cm}
% \setlength{\textheight}{20.32cm}
% %\setlength{\headheight}{15pt}
% %\setlength{\headsep}{16pt}
% %\setlength{\footskip}{18pt}
% \renewcommand{\baselinestretch}{1.7} % Line spacing


% % \tableofcontents
% \makeatletter
% \renewcommand\tableofcontents{%
%     \if@twocolumn
%       \@restonecoltrue\onecolumn
%     \else
%       \@restonecolfalse
%     \fi
%     \chapter*{\contentsname
%         \@mkboth{\contentsname}{\contentsname}}%
%     \@starttoc{toc}%
%     \if@restonecol\twocolumn\fi
%     }

% % \listoffigures
% \renewcommand\listoffigures{%
%     \if@twocolumn
%       \@restonecoltrue\onecolumn
%     \else
%       \@restonecolfalse
%     \fi
%     \chapter*{\listfigurename
%       \@mkboth{\listfigurename}{\listfigurename}}%
%     \@starttoc{lof}%
%     \if@restonecol\twocolumn\fi
%     }

% % \listoftables
% \renewcommand\listoftables{%
%     \if@twocolumn
%       \@restonecoltrue\onecolumn
%     \else
%       \@restonecolfalse
%     \fi
%     \chapter*{\listtablename
%       \@mkboth{\listtablename}{\listtablename}}%
%     \@starttoc{lot}%
%     \if@restonecol\twocolumn\fi
%     }

% % thebibliograph
% %\renewenvironment{thebibliography}[1]
% %     {\chapter*{\bibname
% %        \@mkboth{\bibname}{\bibname}}%
% %      \list{\@biblabel{\@arabic\c@enumiv}}%
% %           {\settowidth\labelwidth{\@biblabel{#1}}%
% %            \leftmargin\labelwidth
% %            \advance\leftmargin\labelsep
% %            \@openbib@code
% %            \usecounter{enumiv}%
% %            \let\p@enumiv\@empty
% %            \renewcommand\theenumiv{\@arabic\c@enumiv}}%
% %      \sloppy
% %      \clubpenalty4000
% %      \@clubpenalty \clubpenalty
% %      \widowpenalty4000%
% %      \sfcode`\.\@m}
% %     {\def\@noitemerr
% %       {\@latex@warning{Empty `thebibliography' environment}}%
%  %     \endlist}

% % bibliography
% %\RequirePackage{natbib}
% \usepackage[style=ieee,backend=biber]{biblatex}

% \DeclareFieldFormat{url}{\url{#1}}
% \DeclareFieldFormat[article]{pages}{#1}
% \DeclareFieldFormat[inproceedings]{pages}{\lowercase{pp.}#1}
% \DeclareFieldFormat[incollection]{pages}{\lowercase{pp.}#1}
% \DeclareFieldFormat[article]{volume}{\mkbibbold{#1}}
% \DeclareFieldFormat[article]{number}{\mkbibparens{#1}}
% \DeclareFieldFormat[article]{title}{\MakeCapital{#1}}
% \DeclareFieldFormat[article]{url}{}
% \DeclareFieldFormat[book]{url}{}
% \DeclareFieldFormat[inbook]{url}{}
% \DeclareFieldFormat[incollection]{url}{}
% \DeclareFieldFormat[inproceedings]{url}{}
% \DeclareFieldFormat[inproceedings]{title}{#1}
% \DeclareFieldFormat{shorthandwidth}{#1}

% % No dot before number of articles
% \usepackage{xpatch}
% \xpatchbibmacro{volume+number+eid}{\setunit*{\adddot}}{}{}{}

% % Remove In: for an article.
% \renewbibmacro{in:}{%
%  	\ifentrytype{article}{}{%
%   	\printtext{\bibstring{in}\intitlepunct}}}

% % Get rid of months in dates (not sure that this works)
% \AtEveryBibitem{\clearfield{month}}
% \AtEveryCitekey{\clearfield{month}}

% \def\thebibliography#1{\chapter*{\bibname\@mkboth
%   {{\bibname}}{{\bibname}}}%
%   \addcontentsline{toc}{chapter}{\bibname}%
%   \list
%   {\@biblabel{\arabic{enumiv}}}{\settowidth\labelwidth{\@biblabel{#1}}%
% 	\leftmargin\labelwidth
% 	\advance\leftmargin\labelsep
% 	\usecounter{enumiv}%
% 	\let\p@enumiv\@empty
% 	\def\theenumiv{\arabic{enumiv}}}%
% 	\def\newblock{\hskip .11em plus.33em minus.07em}%
% 	\sloppy\clubpenalty4000\widowpenalty4000
% 	\sfcode`\.=\@m}

% \def\endthebibliography{%
%   \def\@noitemerr{\@warning{Empty `thebibliography' environment}}%
%   \endlist}

% % Input the format.tex file.
% % \input format.tex
% % \endinput
