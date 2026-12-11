$(document).ready(function () {
    const $editor = $('#code-editor');
    const INDENT = '    ';
    const PAIRS = { '{': '}', '(': ')', '[': ']', '"': '"', "'": "'" };
    const CLOSERS = new Set(Object.values(PAIRS));

    // 실행 취소(Ctrl+Z) 기록을 유지하며 삽입
    function insert(el, text, start, end) {
        el.setSelectionRange(start, end);
        if (!document.execCommand('insertText', false, text)) {
            el.setRangeText(text, start, end, 'end'); // fallback
        }
        $(el).trigger('input');
    }

    $editor.on('keydown', function (e) {
        if (e.isComposing || e.keyCode === 229) return;   // 한글 조합 중
        if (e.ctrlKey || e.metaKey || e.altKey) return;   // 단축키

        const el = this;
        const start = el.selectionStart;
        const end = el.selectionEnd;
        const value = el.value;

        // 1. Tab / Shift+Tab
        if (e.key === 'Tab') {
            e.preventDefault();
            const lineStart = value.lastIndexOf('\n', start - 1) + 1;

            if (start === end && !e.shiftKey) {
                insert(el, INDENT, start, end);
                return;
            }
            // 선택된 줄 전체 들여쓰기 / 내어쓰기
            const block = value.substring(lineStart, end);
            const lines = block.split('\n');
            const changed = lines.map(l =>
                e.shiftKey ? l.replace(/^ {1,4}|^\t/, '') : INDENT + l
            ).join('\n');
            insert(el, changed, lineStart, end);
            el.setSelectionRange(lineStart, lineStart + changed.length);
            return;
        }

        // 2. 닫는 문자 → 커서만 넘기기 (자동 닫기보다 먼저!)
        if (CLOSERS.has(e.key) && start === end && value[start] === e.key) {
            e.preventDefault();
            el.setSelectionRange(start + 1, start + 1);
            return;
        }

        // 3. 괄호/따옴표 자동 닫기
        if (PAIRS[e.key]) {
            const isQuote = e.key === '"' || e.key === "'";
            // don't 같은 경우는 자동 닫기 안 함
            if (isQuote && start === end && /\w/.test(value[start - 1] || '')) return;

            e.preventDefault();
            const selected = value.substring(start, end);
            insert(el, e.key + selected + PAIRS[e.key], start, end);
            el.setSelectionRange(start + 1, end + 1);
            return;
        }

        // 4. 빈 괄호 쌍 동시 삭제
        if (e.key === 'Backspace' && start === end && start > 0) {
            if (PAIRS[value[start - 1]] === value[start]) {
                e.preventDefault();
                insert(el, '', start - 1, start + 1);
            }
            return;
        }

        // 5. Enter: 들여쓰기 유지 + {} 내부 확장
        if (e.key === 'Enter') {
            e.preventDefault();
            const lineStart = value.lastIndexOf('\n', start - 1) + 1;
            const indent = value.substring(lineStart, start).match(/^[ \t]*/)[0];

            if (value[start - 1] === '{' && value[end] === '}') {
                const inner = indent + INDENT;
                insert(el, '\n' + inner + '\n' + indent, start, end);
                const pos = start + 1 + inner.length;
                el.setSelectionRange(pos, pos);
            } else {
                insert(el, '\n' + indent, start, end);
            }
        }
        
    });
    const $highlightLayer = $('.highlight-layer code');

    $editor.on('input', function () {
        // 1. HTML 태그 깨짐 방지 (<, >, & 치환)
        const currentCode = $(this).val()
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');

        // 2. 원하는 키워드 색칠
        const highlighted = currentCode
            .replace(/\bint\b/g, '<span style="color: #569cd6;">int</span>')
            .replace(/\bfor\b/g, '<span style="color: #569cd6;">for</span>')
            .replace(/\bwhile\b/g, '<span style="color: #569cd6;">while</span>');
        // 3. 뒤쪽 레이어에 반영 (마지막 줄바꿈 보정 포함)
        $highlightLayer.html(highlighted + (currentCode.endsWith('\n') ? ' ' : ''));
    });

    // 4. 스크롤 동기화 추가
    $editor.on('scroll', function () {
        $('.highlight-layer').scrollTop($(this).scrollTop());
        $('.highlight-layer').scrollLeft($(this).scrollLeft());
    });
});