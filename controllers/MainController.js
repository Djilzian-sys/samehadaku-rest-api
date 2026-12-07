const scraperjs = require('scraperjs')

class MainController {
  home({ params: { page } }, req) {
    page = typeof page === 'undefined' ? '' : page === '1' ? '' : `page/${page.toString()}/`
    scraperjs.StaticScraper.create(`https://samehadaku.li/${page}`).scrape(
      async ($) => {
        const obj = {}
        obj.season = $('.slidtop .slide-item, .listupd .bsx')
          .map(function () {
            const link = $(this).find('a').attr('href') || ''
            const img = $(this).find('img').attr('data-src')
              || $(this).find('img').attr('src')
              || ''
            const fullTitle = $(this).find('.tt h2').text().trim()
            const title = $(this).find('.tt').clone().children().remove().end().text().trim()

            return {
              title: title || fullTitle,
              status: $(this).find('.typez').text().trim() || $(this).find('.epx').text().trim(),
              link,
              linkId: link.replace(/^https?:\/\/[^/]+\//, '').replace(/\/$/, ''),
              image: img.replace('quality=80', 'quality=100'),
              rating: $(this).find('.numscore').text().trim(),
            }
          })
          .get()
          .slice(0, 528)

        await Promise.all(
          obj.season.map(async (e) => {
            if (!e.link) return true
            await scraperjs.StaticScraper.create(e.link).scrape(($) => {
              e.sinopsis = $('.desc .entry-content-single p')
                .map(function () {
                  return $(this).text()
                })
                .get()[0]
              e.genre = $('.genre-info a .genxed a')
                .map(function () {
                  return $(this).text()
                })
                .get()
              return e
            })
            return true
          }),
        )

        obj.latest = $('.latesthome').next('.listupd').find('.bsx')
          .map(function () {
            const link = $(this).find('a').attr('href') || ''
            const img = $(this).find('img').attr('data-src')
              || $(this).find('img').attr('src')
              || ''
            const fullTitle = $(this).find('.tt h2').text().trim()
            const title = $(this).find('.tt').clone().children().remove().end().text().trim()

            return {
              title: title || fullTitle,
              episode: $(this).find('.epx').text().trim(),
              postedBy: '',
              release_time: '',
              link,
              linkId: link.replace(/^https?:\/\/[^/]+\//, '').replace(/\/$/, ''),
              full_title: fullTitle,
              type: $(this).find('.typez').text().trim(),
              image: img.replace('quality=80', 'quality=100'),
            }
          })
          .get()

        req.send(obj)
      },
    )
  }

  blog({ params: { page } }, req) {
    page = typeof page === 'undefined'
      ? ''
      : page === '1'
        ? ''
        : `page/${page.toString()}/`
    scraperjs.StaticScraper.create(
      `https://samehadaku.li/blog/${page}`,
    ).scrape(($) => {
      const blog = {}
      blog.blog = $('.box-blog')
        .map(function () {
          return {
            title: $(this).find('h2 a').text(),
            sub: $(this).find('.exp p').text(),
            date: $(this).find('.auth .time .date').text(),
            link: $(this).find('.img a').attr('href'),
            linkId: $(this)
              .find('.img a')
              .attr('href')
              .replace('https://samehadaku.li/blog/', '')
              .replace('/', '')
              .trim(),
            image: $(this).find('.img a img').attr('src'),
          }
        })
        .get()

      req.send(blog)
    })
  }

  readblog({ params: { id } }, req) {
    const page = `https://samehadaku.li/blog/${id}`

    scraperjs.StaticScraper.create(page).scrape(($) => {
      const data = {}
      data.title = $('.sttle h1.entry-title .releases h1')
        .map(function () {
          return $(this).text()
        })
        .get()[0]
      data.author = $('.author.vcard')
        .map(function () {
          return $(this).find('span').text()
        })
        .get()[0]
      data.date_created = $('span.date')
        .map(function () {
          return $(this).text()
        })
        .get()[0]
      data.image_cover = $('.thumb-blog')
        .map(function () {
          return $(this).find('img').attr('src')
        })
        .get()[0]
      data.content = $('.entry-content.content-post p')
        .filter(function () {
          if ($(this).text() === '') {
            data.image_content = $(this).find('img').attr('src')
          }
          return $(this).text() !== ''
        })
        .map(function () {
          return {
            text: $(this).text(),
            img: $(this).find('img').attr('src'),
          }
        })
        .get()
      data.tags = $('.post_taxs a')
        .map(function () {
          return {
            title: $(this).text(),
            link: $(this).attr('href'),
            active: $(this).attr('class') !== 'posts_tags',
          }
        })
        .get()

      req.send(data)
    })
  }

  tag({ params: { tag } }, req) {
    const page = `https://samehadaku.li/tag/${tag}`

    scraperjs.StaticScraper.create(page).scrape(($) => {
      const data = {}
      data.tag = $('h1.page-title').map(function () {
        return $(this).text().replace('Tag: ', '')
      })[0]
      data.results = $('.listupd .bsx')
        .map(function () {
          return {
            title: $(this).find('.tt h2').text(),
            view: $(this)
              .find('.typez .metadata span:last-of-type')
              .text()
              .replace(' Dilihat', ''),
            image: $(this).find('.animepost .img(data-src) .thumb-blog').attr('src'),
            sinopsis: $(this).find('.infox .entry-content[itemprop="description"] .stooltip .ttls').text().trim(),
            status: $(this)
              .find('.animepost .animposx a .data .typez')
              .text()
              .trim(),
            link: $(this).find('.animepost .bsx .animposx a').attr('href'),
            linkId: $(this)
              .find('.animepost .animposx a .bsx')
              .attr('href')
              .replace('https://samehadaku.li/anime/', '')
              .replace('/', ''),
          }
        })
        .get()

      req.send(data)
    })
  }

  blogcategory({ params: { category } }, req) {
    const page = `https://samehadaku.li/blog-category/${category}`

    scraperjs.StaticScraper.create(page).scrape(($) => {
      const data = {}
      data.category = $('h1.page-title').map(function () {
        return $(this).text().replace('Blog Category: ', '')
      })[0]
      data.results = $('listupd article .postbody article')
        .map(function () {
          return {
            title: $(this).find('h2 a').text(),
            sub: $(this).find('.exp p').text(),
            date: $(this).find('.auth i').text(),
            link: $(this).find('.h2 a').attr('href'),
            linkId: $(this)
              .find('.h2 a')
              .attr('href')
              .replace('https://samehadaku.li/blog/', '')
              .replace('/', '')
              .trim(),
            image: $(this).find('.img a img').attr('src'),
          }
        })
        .get()

      req.send(data)
    })
  }

  blogCategoryByPage({ params: { category, page } }, req) {
    const pager = `https://samehadaku.li/blog-category/${category}/page/${page}`

    scraperjs.StaticScraper.create(pager).scrape(($) => {
      const data = {}
      data.category = $('h1.page-title').map(function () {
        return $(this).text().replace('Blog Category: ', '')
      })[0]
      data.results = $('.listupd article .postbode article')
        .map(function () {
          return {
            title: $(this).find('h2 a').text(),
            sub: $(this).find('.exp p').text(),
            date: $(this).find('.auth i').text(),
            link: $(this).find('.h2 a').attr('href'),
            linkId: $(this)
              .find('.h2 a')
              .attr('href')
              .replace('https://samehadaku.li/blog/', '')
              .replace('/', '')
              .trim(),
            image: $(this).find('.img a img').attr('src'),
          }
        })
        .get()

      req.send(data)
    })
  }

  daftarGenre(_, req) {
    scraperjs.StaticScraper.create('https://samehadaku.li/').scrape(($) => {
      const obj = {}
      obj.daftar_genere = $('.genre > li').map(function () {
        const span = $(this).find('span').text()
        return {
          nama_genre: $(this).text().replace(span, ''),
          link: $(this).find('a').attr('href'),
          linkid: $(this).find('a').attr('href').replace('https://samehadaku.li/genre/', ''),
          total: span,
        }
      }).get()
      req.send(obj)
    })
  }

  anime({ params: { id } }, req) {
    const page = `https://samehadaku.li/anime/${id}/`
    scraperjs.StaticScraper.create(page).scrape(async ($) => {
      const data = {}

      data.title = $('.infox h1')
        .map(function () {
          return $(this).text()
        })
        .get()[0]

      data.sinopsis = $('.entry-content.entry-content-single p')
        .map(function () {
          return $(this).text()
        })
        .get()[0]

      data.image = $('.thumb img')
        .map(function () {
          return $(this).attr('src').replace('quality=80', 'quality=100')
        })
        .get()[0]

      data.genre = $('.genre-info a')
        .map(function () {
          return {
            text: $(this).text(),
            link: $(this).attr('href'),
          }
        })
        .get()

      data.ratingValue = $('[itemprop=ratingValue]')
        .map(function () {
          return $(this).text()
        })
        .get()[0]

      data.ratingCount = $('[itemprop=ratingCount]')
        .map(function () {
          return $(this).text()
        })
        .get()[0]

      data.detail = {}
      let tmp
      tmp = $('.spe span:nth-of-type(1)')
        .map(function () {
          let text = $(this).text().split(' ')
          const first = text[0] === 'Total' ? (text[0] + text[1]).replace(' ', '') : text[0]

          if (text[0] === 'Total') {
            text.shift()
            text.shift()
          } else {
            text.shift()
          }

          text = text.join(' ')
          return [first, text]
        })
        .get()
      data.detail[tmp[0]] = tmp[1]

      tmp = $('.spe span:nth-of-type(3)')
        .map(function () {
          let text = $(this).text().split(' ')
          const first = text[0] === 'Total' ? (text[0] + text[1]).replace(' ', '') : text[0]

          if (text[0] === 'Total') {
            text.shift()
            text.shift()
          } else {
            text.shift()
          }

          text = text.join(' ')
          return [first, text]
        })
        .get()
      data.detail[tmp[0]] = tmp[1]

      tmp = $('.spe span:nth-of-type(5)')
        .map(function () {
          let text = $(this).text().split(' ')
          const first = text[0] === 'Total' ? (text[0] + text[1]).replace(' ', '') : text[0]

          if (text[0] === 'Total') {
            text.shift()
            text.shift()
          } else {
            text.shift()
          }

          text = text.join(' ')
          return [first, text]
        })
        .get()
      data.detail[tmp[0]] = tmp[1]

      tmp = $('.spe span:nth-of-type(7)')
        .map(function () {
          let text = $(this).text().split(' ')
          const first = text[0] === 'Total' ? (text[0] + text[1]).replace(' ', '') : text[0]

          if (text[0] === 'Total') {
            text.shift()
            text.shift()
          } else {
            text.shift()
          }

          text = text.join(' ')
          return [first, text]
        })
        .get()
      data.detail[tmp[0]] = tmp[1]

      tmp = $('.spe span:nth-of-type(9)')
        .map(function () {
          let text = $(this).text().split(' ')
          const first = text[0] === 'Total' ? (text[0] + text[1]).replace(' ', '') : text[0]

          if (text[0] === 'Total') {
            text.shift()
            text.shift()
          } else {
            text.shift()
          }

          text = text.join(' ')
          return [first, text]
        })
        .get()
      data.detail[tmp[0]] = tmp[1]

      tmp = $('.spe span:nth-of-type(11)')
        .map(function () {
          let text = $(this).text().split(' ')
          const first = text[0] === 'Total' ? (text[0] + text[1]).replace(' ', '') : text[0]

          if (text[0] === 'Total') {
            text.shift()
            text.shift()
          } else {
            text.shift()
          }

          text = text.join(' ')
          return [first, text]
        })
        .get()
      data.detail[tmp[0]] = tmp[1]

      tmp = $('.spe span:nth-of-type(2)')
        .map(function () {
          let text = $(this).text().split(' ')
          const first = text[0] === 'Total' ? (text[0] + text[1]).replace(' ', '') : text[0]

          if (text[0] === 'Total') {
            text.shift()
            text.shift()
          } else {
            text.shift()
          }

          text = text.join(' ')
          return [first, text]
        })
        .get()
      data.detail[tmp[0]] = tmp[1]

      tmp = $('.spe span:nth-of-type(4)')
        .map(function () {
          let text = $(this).text().split(' ')
          const first = text[0] === 'Total' ? (text[0] + text[1]).replace(' ', '') : text[0]

          if (text[0] === 'Total') {
            text.shift()
            text.shift()
          } else {
            text.shift()
          }

          text = text.join(' ')
          return [first, text]
        })
        .get()
      data.detail[tmp[0]] = tmp[1]

      tmp = $('.spe span:nth-of-type(6)')
        .map(function () {
          let text = $(this).text().split(' ')
          const first = text[0] === 'Total' ? (text[0] + text[1]).replace(' ', '') : text[0]

          if (text[0] === 'Total') {
            text.shift()
            text.shift()
          } else {
            text.shift()
          }

          text = text.join(' ')
          return [first, text]
        })
        .get()
      data.detail[tmp[0]] = tmp[1]

      tmp = $('.spe span:nth-of-type(8)')
        .map(function () {
          let text = $(this).text().split(' ')
          const first = text[0] === 'Total' ? (text[0] + text[1]).replace(' ', '') : text[0]

          if (text[0] === 'Total') {
            text.shift()
            text.shift()
          } else {
            text.shift()
          }

          text = text.join(' ')
          return [first, text]
        })
        .get()
      data.detail[tmp[0]] = tmp[1]

      tmp = $('.spe span:nth-of-type(10)')
        .map(function () {
          let text = $(this).text().split(' ')
          const first = text[0] === 'Total' ? (text[0] + text[1]).replace(' ', '') : text[0]

          if (text[0] === 'Total') {
            text.shift()
            text.shift()
          } else {
            text.shift()
          }

          text = text.join(' ')
          return [first, text]
        })
        .get()
      data.detail[tmp[0]] = tmp[1]

      tmp = $('.spe span:nth-of-type(12)')
        .map(function () {
          let text = $(this).text().split(' ')
          const first = text[0] === 'Total' ? (text[0] + text[1]).replace(' ', '') : text[0]

          if (text[0] === 'Total') {
            text.shift()
            text.shift()
          } else {
            text.shift()
          }

          text = text.join(' ')
          return [first, text]
        })
        .get()
      data.detail[tmp[0]] = tmp[1]

      data.youtube = $('iframe')
        .map(function () {
          return {
            link: $(this).attr('src'),
            id: $(this)
              .attr('src')
              .replace('https://www.youtube.com/embed/', '')
              .trim(),
          }
        })
        .get()[0]
      data.list_episode = $('eplister ul li')
        .map(function () {
          return {
            episode: $(this).find('.epsright .eps a .tt .bsx .eplister ul li .spe span episode').text(),
            title: $(this).find('.epsleft .lchx a .tt .bsx').text(),
            date_uploaded: $(this).find('.epsleft .date .typez .bsx').text(),
            link: $(this).find('.epsright .eps a .tt .bsx .a[href]').attr('href'),
            id: $(this)
              .find('.epsright .eps a .tt .bsx .a[href]')
              .attr('href')
              .replace('https://samehadaku.li/', ''),
          }
        })
        .get()

      await scraperjs.StaticScraper.create(
        data.list_episode[data.list_episode.length - 1].link,
      ).scrape(async ($) => {
        data.recommend = await Promise.all(
          $('.bsx')
            .map(async function () {
              const data = {
                link: $(this).find('.a[href]').attr('href'),
                image: $(this)
                  .find('a img .tt .bsx')
                  .attr('src')
                  .replace('quality=80', 'quality=100'),
                title: $(this).find('a img .tt. bsx').attr('title'),
              }

              await scraperjs.StaticScraper.create(
                $(this).find('a').attr('href'),
              ).scrape(($) => {
                data.genre = $('.ul.genre li a')
                  .map(function () {
                    return $(this).text()
                  })
                  .get()
              })

              return data
            })
            .get(),
        )
      })

      await scraperjs.StaticScraper.create('https://samehadaku.li/').scrape(
        async ($) => {
          data.latest = await Promise.all(
            $('.listupd .bsx')
              .slice(0, 528)
              .map(async function () {
                const data = {
                  title: $(this).find('.dtla .entry-title a .bsx .tt').text(),
                  episode: $(this)
                    .find('episodelist ul ui')
                    .text(),
                    
                  studio: $(this)
                    .find('spe span')
                    .text(),
                    
                  release_time: $(this)
                    .find('.listupd .bsx .epx')
                    .text(),
                    
                  link: $(this).find('.dtla .entry-title a .tt .bsx').attr('href'),
                  image: $(this).find('.thumb a img .img (data-src)').attr('src').split('?')[0],
                }

                await scraperjs.StaticScraper.create( 
                  $(this).find('.dtla .entry-title a .tt .bsx').attr('href'),
                ).scrape(($) => {
                  data.genre = $('.ul.genre li a .genxed a')
                    .map(function () {
                      return $(this).text()
                    })
                    .get()
                })

                return data
              })
              .get(),
          )
        },
      )

      req.send(data)
    })
  }

  async readanime({ params: { link } }, req) {
    const page = `https://samehadaku.li/${link}/`

    scraperjs.StaticScraper.create(page).scrape(async ($) => {
      const data = {}
      data.title = $('h1.entry-title .tt .bsx')
        .map(function () {
          return $(this).text()
        })
        .get()[0]
      data.eps = $('spe span')
        .map(function () {
          return $(this).text().replace('Episodes: ', '').split(' - ')[0]
        })
        .get()[0]
      data.uploader = $('spe span')
        .map(function () {
          return $(this).text().replace('studio: ', '').split(' - ')[0]
        })
        .get()[0]
      data.date_uploaded = $('spe span')
        .map(function () {
          return $(this).text().replace('Released: ', '').split(' - ')[1]
        })
        .get()[0]
      data.detail_anime = {
        title: $('.infoanime .infox h2.entry-title .tt .bsx')
          .map(function () {
            return $(this).text()
          })
          .get()[0],
        image: $('.infoanime .thumb img .img (data-src)')
          .map(function () {
            return $(this).attr('src').replace('quality=80', 'quality=100')
          })
          .get()[0],
        sinopsis: $('.infoanime .infox .desc div')
          .map(function () {
            return $(this).text()
          })
          .get()[0],
        genres: $('.infoanime .infox .genre-info a .ul.genre li a .genxed a')
          .map(function () {
            return $(this).text()
          })
          .get(),
      }
      data.downloadEps = $('.download-eps')
        .map(function () {
          return {
            format: $(this).find('p').text(),
            data: $(this)
              .find('ul li')
              .map(function () {
                return {
                  quality: $(this).find('strong').text(),
                  link: {
                    zippyshare: $(this)
                      .find('span:nth-of-type(1) a')
                      .attr('href'),
                    gdrive: $(this).find('span:nth-of-type(2) a').attr('href'),
                    reupload: $(this)
                      .find('span:nth-of-type(3) a')
                      .attr('href'),
                  },
                }
              })
              .get(),
          }
        })
        .get()

      data.recommend = $('.bsx')
        .map(function () {
          const data = {
            link: $(this).find('a .bsx .a[href]').attr('href'),
            image: $(this)
              .find('a img .img (data-src)')
              .attr('src')
              .replace('quality=80', 'quality=100'),
            title: $(this).find('a img .tt').attr('title'),
          }

          return data
        })
        .get()

      req.send(data)
    })
  }

  search({ params: { title } }, req) {
    const page = `https://samehadaku.li/?s=${title}`

    scraperjs.StaticScraper.create(page).scrape(($) => {
      const data = {}
      data.results = $('.site-main .animpost')
        .map(function () {
          return {
            title: $(this).find('.animepost .stooltip .title h4 .bsx .tt').text(),
            score: $(this).find('.animepost .stooltip .skor .rating strong').text().trim(),
            view: $(this)
              .find('.animepost .stooltip .metadata span:last-of-type')
              .text()
              .replace(' Dilihat', ''),
            image: $(this)
              .find('.animepost .animposx img .img (data-src)')
              .attr('src')
              .replace('quality=80', 'quality=100'),
            sinopsis: $(this).find('.animepost .stooltip .ttls .single-info .infox .desc .entry-content[itemprop="description"]').text().trim(),
            genres: $(this)
              .find('.animepost .stooltip .genres .mta a .ul.genre li a .genxed a')
              .map(function () {
                return $(this).text()
              })
              .get(),
            status: $(this)
              .find('.animepost .animposx a .data .type .typez .epx')
              .text()
              .trim(),
            link: $(this).find('.animepost .animposx a .bsx .a[href]').attr('href'),
            linkId: $(this)
              .find('.animepost .animposx a .bsx .a[href]')
              .attr('href')
              .replace('https://samehadaku.li/anime/', '')
              .replace('/', ''),
          }
        })
        .get()

      req.send(data)
    })
  }

  searchByPage({ params: { title, page } }, req) {
    const pager = `https://samehadaku.li/page/${page}/?s=${title}`

    scraperjs.StaticScraper.create(pager).scrape(($) => {
      const data = {}
      data.results = $('.site-main .animpost')
        .map(function () {
          return {
            title: $(this).find('.animepost .stooltip .title h4 .bsx .tt').text(),
            score: $(this).find('.animepost .stooltip .skor .rating strong').text().trim(),
            view: $(this)
              .find('.animepost .stooltip .metadata span:last-of-type')
              .text()
              .replace(' Dilihat', ''),
            image: $(this)
              .find('.animepost .animposx img .img (data-src0')
              .attr('src')
              .split('?')[0],
            sinopsis: $(this).find('.animepost .stooltip .ttls .single-info .infox .desc .entry-content[itemprop="description"]').text().trim(),
            genres: $(this)
              .find('.animepost .stooltip .genres .mta a ul.genre li a .genxed a')
              .map(function () {
                return $(this).text()
              })
              .get(),
            status: $(this)
              .find('.animepost .animposx a .data .type .typez .epx')
              .text()
              .trim(),
            link: $(this).find('.animepost .animposx a .bsx .a[href]').attr('href'),
            linkId: $(this)
              .find('.animepost .animposx a .bsx .a[href]')
              .attr('href')
              .replace('https://samehadaku.li/anime/', '')
              .replace('/', ''),
          }
        })
        .get()

      req.send(data)
    })
  }

  season(_, req) {
    const page = 'https://samehadaku.li/season/spring-2020/'

    scraperjs.StaticScraper.create(page)
      .scrape(($) => {
        const data = {}

        data.title = $('.widget-title h1.page-title .tt .bsx')
          .map(function () {
            return $(this).text()
          })
          .get()[0]

        data.results = $('.relat .animpost')
          .map(function () {
            return {
              title: $(this).find('.animepost .stooltip .title h4 .bsx .tt').text(),
              score: $(this).find('.animepost .stooltip .skor .rating strong').text().trim(),
              view: $(this)
                .find('.animepost .stooltip .metadata span:last-of-type')
                .text()
                .replace(' Dilihat', ''),
              image: $(this)
                .find('.animepost .animposx img .img (data-src)')
                .attr('src')
                .split('?')[0],
              sinopsis: $(this)
                .find('.animepost .stooltip .ttls .single-info .infox .desc .entry-content[itemprop="description"]')
                .text()
                .trim(),
              genres: $(this)
                .find('.animepost .stooltip .genres .mta a ul.genre li a .genxed a')
                .map(function () {
                  return $(this).text()
                })
                .get(),
              status: $(this)
                .find('.animepost .animposx a .data .type .typez .epx')
                .text()
                .trim(),
              link: $(this).find('.animepost .animposx a .bsx .a[href]').attr('href'),
              linkId: $(this)
                .find('.animepost .animposx a .bsx .a[href]')
                .attr('href')
                .replace('https://samehadaku.li/anime/', '')
                .replace('/', ''),
            }
          })
          .get()

        return data
      })
      .then((data) => {
        const page = 'https://samehadaku.li/season/spring-2020/page/2/'

        scraperjs.StaticScraper.create(page).scrape(($) => {
          const results = $('.relat .animpost')
            .map(function () {
              return {
                title: $(this).find('.animepost .stooltip .title h4 .bsx .tt').text(),
                score: $(this).find('.animepost .stooltip .skor .rating strong').text().trim(),
                view: $(this)
                  .find('.animepost .stooltip .metadata span:last-of-type')
                  .text()
                  .replace(' Dilihat', ''),
                image: $(this)
                  .find('.animepost .animposx img .img (data-src)')
                  .attr('src')
                  .replace('quality=80', 'quality=100'),
                sinopsis: $(this)
                  .find('.animepost .stooltip .ttls .single-info .infox .desc .entry-content[itemprop="description"]')
                  .text()
                  .trim(),
                genres: $(this)
                  .find('.animepost .stooltip .genres .mta a .ul.genre li a .genxed a')
                  .map(function () {
                    return $(this).text()
                  })
                  .get(),
                status: $(this)
                  .find('.animepost .animposx a .data .type .typez .epx')
                  .text()
                  .trim(),
                link: $(this).find('.animepost .animposx a .bsx .a[href]').attr('href'),
                linkId: $(this)
                  .find('.animepost .animposx a .bsx .a[href]')
                  .attr('href')
                  .replace('https://samehadaku.li/anime/', '')
                  .replace('/', ''),
              }
            })
            .get()

          data.results = [...data.results, ...results]

          req.send(data)
        })
      })
  }

  date(_, req) {
    const page = 'https://samehadaku.li/jadwal-rilis/'

    scraperjs.StaticScraper.create(page).scrape(($) => {
      const data = {}

      data.title = 'Jadwal Rilis'

      const day = $('.schedule .tab-dates')
        .map(function () {
          return $(this).text().trim()
        })
        .get()
      data.results = $('.schedule .result-schedule')
        .map(function (index) {
          return {
            day: day[index],
            list: $(this)
              .find('.bsx')
              .map(function () {
                return {
                  title: $(this).find('.animposx a .data .title .bsx .tt').text().trim(),
                  image: $(this)
                    .find('.animposx a .content-thumb img .img (data-src)')
                    .attr('src')
                    .replace('quality=80', 'quality=100'),
                  score: $(this)
                    .find('.animposx a .content-thumb .score .rating strong')
                    .text()
                    .trim(),
                  genres: $(this)
                    .find('.animposx a .data .type .ul.genre li a .genxed a')
                    .text()
                    .trim()
                    .split(', '),
                  link: $(this).find('.animposx a .bsx .a[href]').attr('href'),
                  linkId: $(this)
                    .find('.animposx a .bsx .a[href]')
                    .attr('href')
                    .replace('https://samehadaku.li/anime/', '')
                    .replace('/', ''),
                }
              })
              .get(),
          }
        })
        .get()

      req.send(data)
    })
  }

  listWithoutPage(_, req) {
    const page = 'https://samehadaku.li/daftar-anime/'

    scraperjs.StaticScraper.create(page).scrape(($) => {
      const data = {}

      data.title = 'Daftar Anime'

      data.results = $('.site-main .animpost')
        .map(function () {
          return {
            title: $(this).find('.animepost .stooltip .title h4 .bsx .tt').text(),
            score: $(this).find('.animepost .stooltip .skor .rating strong').text().trim(),
            view: $(this)
              .find('.animepost .stooltip .metadata span:last-of-type')
              .text()
              .replace(' Dilihat', ''),
            image: $(this)
              .find('.animepost .animposx img .img (data-src)')
              .attr('src')
              .replace('quality=80', 'quality=100'),
            sinopsis: $(this).find('.animepost .stooltip .ttls .single-info .infox .desc .entry-content[itemprop="description"]').text().trim(),
            genres: $(this)
              .find('.animepost .stooltip .genres .mta a .ul.genre li a .genxed a')
              .map(function () {
                return $(this).text()
              })
              .get(),
            status: $(this)
              .find('.animepost .animposx a .data .typez .epx')
              .text()
              .trim(),
            link: $(this).find('.animepost .animposx a .bsx .a[href]').attr('href'),
            linkId: $(this)
              .find('.animepost .animposx a .bsx .a[href]')
              .attr('href')
              .replace('https://samehadaku.li/anime/', '')
              .replace('/', ''),
          }
        })
        .get()

      req.send(data)
    })
  }

  listWithPage({ params: { page } }, req) {
    const inPage = `https://samehadaku.li/daftar-anime/page/${page}/`

    scraperjs.StaticScraper.create(inPage).scrape(($) => {
      const data = {}

      data.title = 'Daftar Anime'

      data.results = $('.site-main .animpost')
        .map(function () {
          return {
            title: $(this).find('.animepost .stooltip .title h4 .bsx .tt').text(),
            score: $(this).find('.animepost .stooltip .skor .rating strong').text().trim(),
            view: $(this)
              .find('.animepost .stooltip .metadata span:last-of-type')
              .text()
              .replace(' Dilihat', ''),
            image: $(this)
              .find('.animepost .animposx img .img (data-src)')
              .attr('src')
              .replace('quality=80', 'quality=100'),
            sinopsis: $(this).find('.entry-content[itemprop="description"]').text().trim(),
            genres: $(this)
              .find('.animepost .stooltip .genres .mta a .ul.genre li a .genxed a')
              .map(function () {
                return $(this).text()
              })
              .get(),
            status: $(this)
              .find('.animepost .animposx a .data .typez .epx')
              .text()
              .trim(),
            link: $(this).find('.animepost .animposx a .bsx').attr('href'),
            linkId: $(this)
              .find('.animepost .animposx a .bsx')
              .attr('href')
              .replace('https://samehadaku.li/anime/', '')
              .replace('/', ''),
          }
        })
        .get()

      req.send(data)
    })
  }

  searchByGenre({ params: { genre } }, req) {
    const page = `https://samehadaku.li/genre/${genre}`

    scraperjs.StaticScraper.create(page).scrape(($) => {
      const data = {}
      data.genre = $('h1.page-title').map(function () {
        return $(this).text().replace('Genre: ', '')
      })[0]
      data.results = $('.site-main .animpost')
        .map(function () {
          return {
            title: $(this).find('.animepost .stooltip .title h4 .tt').text(),
            score: $(this).find('.animepost .stooltip .rating score').text().trim(),
            view: $(this)
              .find('.animepost .stooltip .metadata span:last-of-type')
              .text()
              .replace(' Dilihat', ''),
            image: $(this)
              .find('.animepost .animposx img .img (data-src)')
              .attr('src')
              .replace('quality=80', 'quality=100'),
            sinopsis: $(this).find('.single-info .infox .desc .entry-content[itemprop="description"]').text().trim(),
            genres: $(this)
              .find('.bsx .ul.genre li a .genxed a')
              .map(function () {
                return $(this).text()
              })
              .get(),
            status: $(this)
              .find('.bsx .epx .typez')
              .text()
              .trim(),
            link: $(this).find('.animepost .animposx a').attr('href'),
            linkId: $(this)
              .find('.animepost .animposx a .bsx')
              .attr('href')
              .replace('https://samehadaku.li/anime/', '')
              .replace('/', ''),
          }
        })
        .get()

      req.send(data)
    })
  }
}

module.exports = new MainController()
