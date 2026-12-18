import QtQuick
import qs.Commons as Commons
import qs.Ui

BarWidget {
  id: root
  moduleName: "io.github.elwoodradley.byte-scouts"
  implicitWidth: button.implicitWidth
  implicitHeight: button.implicitHeight

  Commons.Translations { id: strings; directory: Qt.resolvedUrl("i18n") }

  WidgetButton {
    id: button
    anchors.fill: parent
    bar: root.bar
    hasVisualContent: true
    fixedWidth: barSize
    fixedHeight: barSize
    Canvas {
      anchors.centerIn: parent
      width: Math.round(button.barSize * 0.84)
      height: width
      scale: button.pressScale
      smooth: false
      onPaint: {
        const c = getContext("2d")
        const colors = { g:"#57c18d", d:"#226654", y:"#ffdc81", o:"#fa8b47", b:"#372734" }
        const art = [
          "    yyy      ",
          "    y        ",
          "    y   g    ",
          "   yyy ggg   ",
          "  yyyyydgd   ",
          "  yyoyogggg  ",
          " yyyooodggd  ",
          " yyboooogggg ",
          "yybbooooogdd ",
          "ybbbooooob   ",
          "dddddddddddd "
        ]
        for (let y=0; y<art.length; y++) {
          for (let x=0; x<13; x++) {
            const color = colors[art[y][x]]
            if (!color) continue
            c.fillStyle = color
            c.fillRect(Math.floor(x*width/13), Math.floor((y+1)*height/13),
                       Math.ceil(width/13), Math.ceil(height/13))
          }
        }
      }
    }
    onPressed: root.bar.run('omarchy-launch-webapp "file://$HOME/.config/omarchy/plugins/io.github.elwoodradley.byte-scouts/game/index.html"')
  }
}
